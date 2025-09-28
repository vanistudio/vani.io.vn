"use strict";
const moment = require("moment");
const Handlebars = require("handlebars");

module.exports = {
  ifCond: (v1, operator, v2, options) => {
    switch (operator) {
      case "==":
        return v1 == v2 ? options.fn(this) : options.inverse(this);
      case "===":
        return v1 === v2 ? options.fn(this) : options.inverse(this);
      case "!=":
        return v1 != v2 ? options.fn(this) : options.inverse(this);
      case "!==":
        return v1 !== v2 ? options.fn(this) : options.inverse(this);
      case "<":
        return v1 < v2 ? options.fn(this) : options.inverse(this);
      case "<=":
        return v1 <= v2 ? options.fn(this) : options.inverse(this);
      case ">":
        return v1 > v2 ? options.fn(this) : options.inverse(this);
      case ">=":
        return v1 >= v2 ? options.fn(this) : options.inverse(this);
      case "&&":
        return v1 && v2 ? options.fn(this) : options.inverse(this);
      case "||":
        return v1 || v2 ? options.fn(this) : options.inverse(this);
      default:
        return options.inverse(this);
    }
  },
  numberFormat: (number) => Intl.NumberFormat("en-US").format(number || 0),
  math: (left, operator, right, method = "", options) => {
    let result;
    switch (operator) {
      case "+":
        result = left + right;
        break;
      case "-":
        result = left - right;
        break;
      case "*":
        result = left * right;
        break;
      case "/":
        result = left / right;
        break;
      default:
        return 0;
    }

    if (method === "ceil") result = Math.ceil(result);
    if (method === "floor") result = Math.floor(result);
    if (method === "round") result = Math.round(result);

    return result;
  },
  toFixed: (value, decimals) => {
    return parseFloat(value).toFixed(decimals);
  },
  gt: (a, b) => {
    return a > b;
  },
  ceil: (value) => {
    return Math.ceil(value);
  },
  sum: (num1, num2) => num1 + num2,
  minus: (num1, num2) => num1 - num2,
  ioClass: (io) => (io === -1 ? "text-danger" : "text-success"),
  ioSign: (io) => (io === -1 ? "-" : "+"),
  formatDate: (time, format) =>
    format == "all" || format == "day" || format == "month"
      ? moment(time).format(
          format == "all"
            ? "--------"
            : format == "month"
            ? "MM-YYYY"
            : "DD-MM-YYYY"
        )
      : moment(time).format(format),
  timeAgo: (time) => moment(time).locale("vi").fromNow(),
  timeNow: (time) => moment(time).locale("vi").format("DD/MM/YYYY HH:mm:ss"),
  millisecondToDate: (timestamp) => {
    if (!timestamp || isNaN(timestamp)) return "Không rõ";
    return moment(parseInt(timestamp))
      .utcOffset(7)
      .format("DD/MM/YYYY HH:mm:ss");
  },
  lowercase: (str) => {
    return str ? str.toLowerCase() : "";
  },
  select: (value, options) =>
    options
      .fn(this)
      .split("\n")
      .map((v) =>
        !RegExp(`value="${value}"`).test(v)
          ? v
          : v.replace(`value="${value}"`, `value="${value}"` + " selected")
      )
      .join("\n"),
  toJSON: (data) => JSON.stringify(data),
  prettyJSON: (data) => JSON.stringify(data, null, "\t"),
  joinArray: (data, text) => data.join(text),
  randArray: (data) => {
    let array = data.split(",");
    return array[Math.floor(Math.random() * array.length)];
  },
  truncate: (str, len) => {
    if (typeof str !== "string") return "";
    return str.length > len ? str.substring(0, len) + "..." : str;
  },
  getDomain: (url) => {
    try {
      const domain = new URL(url).hostname;
      return domain.replace(/^www\./, "");
    } catch (e) {
      return url;
    }
  },
  maskMiddleString: (str, visibleChars = 7, maskChar) => {
    if (!str || typeof str !== "string") return "";

    const combinedString = str.replace(/\|/g, "");
    const maskSymbol = typeof maskChar === "string" ? maskChar : "*";
    const mask = maskSymbol.repeat(7);

    if (combinedString.length <= visibleChars * 2) {
      return combinedString;
    }

    const firstChars = combinedString.substring(0, visibleChars);
    const lastChars = combinedString.substring(
      combinedString.length - visibleChars
    );

    return `${firstChars}${mask}${lastChars}`;
  },
  section: function (name, options) {
    if (!this._sections) this._sections = {};
    this._sections[name] = options.fn(this);
    return null;
  },
  textToParagraphs: (text) => {
    if (!text) return "";
    const lines = text.split(/\r?\n/).filter((line) => line.trim() !== "");
    return lines.map((line) => `<p>${line.trim()}</p>`).join("");
  },
  eq: (a, b) => {
    return a === b;
  },
  notEq: (a, b) => {
    return a !== b;
  },
  splitAndTrim: function (str) {
    return str.split(",").map((item) => item.trim());
  },
  splitDisplayName: (displayName, index) => {
    const parts = displayName.split(" - ");
    return parts[index] || "";
  },
  defaultIfEmpty: (value, defaultValue) => {
    if (value === null || value === undefined || value === "") {
      return defaultValue;
    }
    return value;
  },
  discounted: function (rate, percent) {
    const r = Number(rate);
    const p = Number(percent);

    if (isNaN(r) || isNaN(p)) return "0";
    const result = r - (r * p) / 100;

    return result.toFixed(5);
  },
  renderPagination: (pagination, baseUrl) => {
    let { currentPage, lastPage, search, datePeriod } = pagination;
    let html = '<nav><ul class="pagination">';

    const queryParams = [];
    if (search) queryParams.push(`search=${encodeURIComponent(search)}`);
    if (datePeriod)
      queryParams.push(`datePeriod=${encodeURIComponent(datePeriod)}`);
    const buildUrl = (page) => {
      if (page < 1 || page > lastPage) return "#"; // Prevent invalid page numbers
      return `${baseUrl}?page=${page}${
        queryParams.length ? "&" + queryParams.join("&") : ""
      }`;
    };

    if (currentPage === 1) {
      html += `<li class="page-item disabled" aria-disabled="true" aria-label="« Previous">
                    <span class="page-link" aria-hidden="true">‹</span>
                </li>`;
    } else {
      html += `<li class="page-item">
                    <a class="page-link" href="${buildUrl(
                      currentPage - 1
                    )}" rel="prev" aria-label="Previous">‹</a>
                </li>`;
    }

    for (let i = 1; i <= lastPage; i++) {
      if (i === currentPage) {
        html += `<li class="page-item active" aria-current="page"><span class="page-link">${i}</span></li>`;
      } else {
        html += `<li class="page-item"><a class="page-link" href="${buildUrl(
          i
        )}">${i}</a></li>`;
      }
    }

    if (currentPage === lastPage) {
      html += `<li class="page-item disabled" aria-disabled="true" aria-label="Next »">
                    <span class="page-link" aria-hidden="true">›</span>
                </li>`;
    } else {
      html += `<li class="page-item">
                    <a class="page-link" href="${buildUrl(
                      currentPage + 1
                    )}" rel="next" aria-label="Next »">›</a>
                </li>`;
    }

    html += "</ul></nav>";
    return html;
  },
  JSONstringify: (context) => {
    return JSON.stringify(context);
  },
  stripHtmlTags: (html) => {
    if (!html) return "";
    return String(html).replace(/<[^>]*>/g, "");
  },
  formatTime: (seconds) => {
    if (!seconds || seconds < 0) return "0 giây";
    
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    
    const parts = [];
    if (hours > 0) parts.push(`${hours} giờ`);
    if (minutes > 0) parts.push(`${minutes} phút`);
    if (remainingSeconds > 0 || parts.length === 0) parts.push(`${remainingSeconds} giây`);
    
    return parts.join(", ");
  },
  formatTimeWithSeconds: (seconds) => {
    if (!seconds || seconds < 0) return "0 (0 giây)";
    
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    
    const parts = [];
    if (hours > 0) parts.push(`${hours} giờ`);
    if (minutes > 0) parts.push(`${minutes} phút`);
    if (remainingSeconds > 0 || parts.length === 0) parts.push(`${remainingSeconds} giây`);
    
    return `${Math.floor(seconds)} (${parts.join(", ")})`;
  },
  noDataSvg: function () {
    return new Handlebars.SafeString(`
            <svg width="184" height="152" viewBox="0 0 184 152" xmlns="http://www.w3.org/2000/svg">
                <g fill="none" fill-rule="evenodd">
                    <g transform="translate(24 31.67)">
                        <ellipse fill-opacity=".8" fill="#F5F5F7" cx="67.797" cy="106.89" rx="67.797" ry="12.668"></ellipse>
                        <path d="M122.034 69.674L98.109 40.229c-1.148-1.386-2.826-2.225-4.593-2.225h-51.44c-1.766 0-3.444.839-4.592 2.225L13.56 69.674v15.383h108.475V69.674z" fill="#AEB8C2"></path>
                        <path d="M101.537 86.214L80.63 61.102c-1.001-1.207-2.507-1.867-4.048-1.867H31.724c-1.54 0-3.047.66-4.048 1.867L6.769 86.214v13.792h94.768V86.214z" fill="url(#linearGradient-1)" transform="translate(13.56)"></path>
                        <path d="M33.83 0h67.933a4 4 0 0 1 4 4v93.344a4 4 0 0 1-4 4H33.83a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4z" fill="#F5F5F7"></path>
                        <path d="M42.678 9.953h50.237a2 2 0 0 1 2 2V36.91a2 2 0 0 1-2 2H42.678a2 2 0 0 1-2-2V11.953a2 2 0 0 1 2-2zM42.94 49.767h49.713a2.262 2.262 0 1 1 0 4.524H42.94a2.262 2.262 0 0 1 0-4.524zM42.94 61.53h49.713a2.262 2.262 0 1 1 0 4.525H42.94a2.262 2.262 0 0 1 0-4.525zM121.813 105.032c-.775 3.071-3.497 5.36-6.735 5.36H20.515c-3.238 0-5.96-2.29-6.734-5.36a7.309 7.309 0 0 1-.222-1.79V69.675h26.318c2.907 0 5.25 2.448 5.25 5.42v.04c0 2.971 2.37 5.37 5.277 5.37h34.785c2.907 0 5.277-2.421 5.277-5.393V75.1c0-2.972 2.343-5.426 5.25-5.426h26.318v33.569c0 .617-.077 1.216-.221 1.789z" fill="#DCE0E6"></path>
                    </g>
                    <path d="M149.121 33.292l-6.83 2.65a1 1 0 0 1-1.317-1.23l1.937-6.207c-2.589-2.944-4.109-6.534-4.109-10.408C138.802 8.102 148.92 0 161.402 0 173.881 0 184 8.102 184 18.097c0 9.995-10.118 18.097-22.599 18.097-4.528 0-8.744-1.066-12.28-2.902z" fill="#DCE0E6"></path>
                    <g transform="translate(149.65 15.383)" fill="#FFF">
                        <ellipse cx="20.654" cy="3.167" rx="2.849" ry="2.815"></ellipse>
                        <path d="M5.698 5.63H0L2.898.704zM9.259.704h4.985V5.63H9.259z"></path>
                    </g>
                </g>
            </svg>
            <p class="mb-0">Không Có Dữ Liệu Hiển Thị !</p>
        `);
  },
};
