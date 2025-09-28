const puppeteer = require("puppeteer")
const { Browser, Page } = puppeteer
const { writeFile, readFile, rename } = require("fs/promises")
const path = require("path")

const WEAPON_LABELS = [
  "Classic",
  "Shorty",
  "Frenzy",
  "Ghost",
  "Sheriff",
  "Stinger",
  "Spectre",
  "Bucky",
  "Judge",
  "Bulldog",
  "Guardian",
  "Phantom",
  "Vandal",
  "Marshal",
  "Outlaw",
  "Operator",
  "Ares",
  "Odin",
  "Melee"
]

const OPGG_URL_BY_WEAPON = {
  Classic: "https://op.gg/valorant/skins?weapon=Classic",
  Shorty: "https://op.gg/valorant/skins?weapon=Shorty",
  Frenzy: "https://op.gg/valorant/skins?weapon=Frenzy",
  Ghost: "https://op.gg/valorant/skins?weapon=Ghost",
  Sheriff: "https://op.gg/valorant/skins?weapon=Sheriff",
  Stinger: "https://op.gg/valorant/skins?weapon=Stinger",
  Spectre: "https://op.gg/valorant/skins?weapon=Spectre",
  Bucky: "https://op.gg/valorant/skins?weapon=Bucky",
  Judge: "https://op.gg/valorant/skins?weapon=Judge",
  Bulldog: "https://op.gg/valorant/skins?weapon=Bulldog",
  Guardian: "https://op.gg/valorant/skins?weapon=Guardian",
  Phantom: "https://op.gg/valorant/skins?weapon=Phantom",
  Vandal: "https://op.gg/valorant/skins?weapon=Vandal",
  Marshal: "https://op.gg/valorant/skins?weapon=Marshal",
  Outlaw: "https://op.gg/valorant/skins?weapon=Outlaw",
  Operator: "https://op.gg/valorant/skins?weapon=Operator",
  Ares: "https://op.gg/valorant/skins?weapon=Ares",
  Odin: "https://op.gg/valorant/skins?weapon=Odin",
  Melee: "https://op.gg/valorant/skins?weapon=Melee"
}

async function scrapeWeaponPage(browser, weapon) {
  const url = OPGG_URL_BY_WEAPON[weapon]
  const page = await browser.newPage()
  try {
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123 Safari/537.36"
    )
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 })
    await page
      .waitForSelector("div.flex.justify-between", { timeout: 20000 })
      .catch(() => {})

    const rows = await page.evaluate(() => {
      const result = []
      const cards = Array.from(
        document.querySelectorAll("div.flex.justify-between")
      )
      for (const meta of cards) {
        const name = (
          meta.querySelector("span.truncate")?.textContent || ""
        ).trim()
        const rightWrapper = meta.querySelector(":scope > div:last-child")
        const hasPriceIcon = !!rightWrapper?.querySelector("svg")
        let price = null
        if (hasPriceIcon) {
          const span = rightWrapper?.querySelector("span")
          const text = (span?.textContent || "").trim()
          if (text) {
            const digits = text.replace(/[^0-9]/g, "")
            if (digits) price = parseInt(digits, 10)
          }
        }
        const tierImg = meta.querySelector("img[alt^='tier']")
        const tierIcon = tierImg?.src || null
        let tier = null
        if (tierImg?.alt) {
          const parts = tierImg.alt.trim().split(/\s+/)
          tier = parts.length >= 2 ? parts[1] : null
        }
        const cardRoot = meta.parentElement?.parentElement
        const image =
          cardRoot?.querySelector("img[alt^='weapon skin image']")?.src || null
        if (name) result.push({ name, price, image, tierIcon, tier })
      }
      return result
    })
    return rows.map(r => ({ ...r, weapon }))
  } finally {
    try {
      await page.close()
    } catch {}
  }
}

async function refreshPrices(ctx) {
  const query = ctx.query || {}
  const onlyWeapon = (query.weapon || "").toString().trim()

  const outPath = path.join(
    process.cwd(),
    "public",
    "vani.io.vn",
    "cdn",
    "game",
    "valorant",
    "weapon_values.json"
  )
  let existing = {}
  try {
    const raw = await readFile(outPath, "utf8")
    existing = JSON.parse(raw || "{}")
  } catch {}
  if (!existing.weapons) existing.weapons = {}
  if (!existing.index) existing.index = {}

  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"]
  })
  try {
    const weaponsToProcess =
      onlyWeapon && WEAPON_LABELS.includes(onlyWeapon)
        ? [onlyWeapon]
        : WEAPON_LABELS

    let total = 0
    for (const weapon of weaponsToProcess) {
      const rows = await scrapeWeaponPage(browser, weapon)
      total += rows.length
      const existingArr = Array.isArray(existing.weapons[weapon])
        ? existing.weapons[weapon]
        : []
      const mapByName = {}
      for (const it of existingArr) {
        if (it?.name) mapByName[it.name.toLowerCase()] = it
      }

      for (const r of rows) {
        const key = r.name.toLowerCase()
        const merged = {
          name: r.name,
          image: r.image,
          tierIcon: r.tierIcon,
          price: r.price,
          tier: r.tier ?? null
        }
        mapByName[key] = merged
        existing.index[key] = {
          weapon,
          price: r.price,
          image: r.image,
          tierIcon: r.tierIcon,
          tier: r.tier ?? null
        }
      }

      existing.weapons[weapon] = Object.values(mapByName)
    }

    existing.generatedAt = new Date().toISOString()
    const tmpPath = outPath + ".tmp"
    await writeFile(tmpPath, JSON.stringify(existing, null, 2), "utf8")
    await rename(tmpPath, outPath)

    return {
      success: true,
      message: "Refreshed OP.GG skin prices",
      data: { total, weapons: weaponsToProcess.length }
    }
  } catch (e) {
    ctx.set.status = 500
    return { success: false, message: e?.message || String(e) }
  } finally {
    try {
      await browser.close()
    } catch {}
  }
}
module.exports = { refreshPrices }
