const nkResult = document.getElementById("result");
const nkHistory = document.getElementById("history");

let nkCurrent = "0";
let nkPrevious = "";
let nkOperator = "";
let nkHistoryText = "";
let nkStartNew = false;

const nkSigns = { "/": "÷", "*": "×", "-": "−", "+": "+" };

function nkFormat(text) {
  if (text === "Error" || text.includes("e")) {
    return text;
  }

  let parts = text.split(".");
  let whole = parts[0];
  let minus = "";

  if (whole.startsWith("-")) {
    minus = "-";
    whole = whole.slice(1);
  }

  whole = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  let formatted = minus + whole;
  if (parts.length > 1) {
    formatted = formatted + "." + parts[1];
  }
  return formatted;
}

function nkShow() {
  nkResult.textContent = nkFormat(nkCurrent);
  nkHistory.textContent = nkHistoryText;

  let length = nkResult.textContent.length;
  if (length > 14) {
    nkResult.style.fontSize = "24px";
  } else if (length > 10) {
    nkResult.style.fontSize = "32px";
  } else {
    nkResult.style.fontSize = "";
  }
}

function nkCalculate(a, b, operator) {
  a = parseFloat(a);
  b = parseFloat(b);
  let answer = 0;

  if (operator === "+") {
    answer = a + b;
  } else if (operator === "-") {
    answer = a - b;
  } else if (operator === "*") {
    answer = a * b;
  } else if (operator === "/") {
    if (b === 0) {
      return "Error";
    }
    answer = a / b;
  }

  return String(Number(answer.toPrecision(12)));
}

function nkShowError() {
  nkCurrent = "Error";
  nkPrevious = "";
  nkOperator = "";
  nkHistoryText = "";
  nkStartNew = true;
  nkShow();
}

function nkAddNumber(number) {
  if (nkStartNew) {
    if (nkOperator === "") {
      nkHistoryText = "";
    }
    nkCurrent = number;
    nkStartNew = false;
  } else if (nkCurrent === "0") {
    nkCurrent = number;
  } else if (nkCurrent.length < 12) {
    nkCurrent = nkCurrent + number;
  }
  nkShow();
}

function nkAddDecimal() {
  if (nkStartNew) {
    if (nkOperator === "") {
      nkHistoryText = "";
    }
    nkCurrent = "0.";
    nkStartNew = false;
  } else if (!nkCurrent.includes(".")) {
    nkCurrent = nkCurrent + ".";
  }
  nkShow();
}

function nkChooseOperator(operator) {
  if (nkCurrent === "Error") {
    return;
  }

  if (nkOperator !== "" && !nkStartNew) {
    let answer = nkCalculate(nkPrevious, nkCurrent, nkOperator);
    if (answer === "Error") {
      nkShowError();
      return;
    }
    nkCurrent = answer;
  }

  nkPrevious = nkCurrent;
  nkOperator = operator;
  nkStartNew = true;
  nkHistoryText = nkFormat(nkPrevious) + " " + nkSigns[operator];
  nkShow();
}

function nkEquals() {
  if (nkOperator === "" || nkCurrent === "Error") {
    return;
  }

  let answer = nkCalculate(nkPrevious, nkCurrent, nkOperator);
  if (answer === "Error") {
    nkShowError();
    return;
  }

  nkHistoryText = nkFormat(nkPrevious) + " " + nkSigns[nkOperator] + " " + nkFormat(nkCurrent) + " =";
  nkCurrent = answer;
  nkPrevious = "";
  nkOperator = "";
  nkStartNew = true;
  nkShow();
}

function nkClear() {
  nkCurrent = "0";
  nkPrevious = "";
  nkOperator = "";
  nkHistoryText = "";
  nkStartNew = false;
  nkShow();
}

function nkDelete() {
  if (nkStartNew) {
    return;
  }

  nkCurrent = nkCurrent.slice(0, -1);
  if (nkCurrent === "" || nkCurrent === "-") {
    nkCurrent = "0";
  }
  nkShow();
}

function nkPercent() {
  if (nkCurrent === "Error") {
    return;
  }

  let value = parseFloat(nkCurrent) / 100;
  nkCurrent = String(Number(value.toPrecision(12)));
  nkShow();
}

const nkButtons = document.querySelectorAll(".btn");

nkButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    let number = button.dataset.number;
    let operator = button.dataset.operator;
    let action = button.dataset.action;

    if (number) {
      nkAddNumber(number);
    } else if (operator) {
      nkChooseOperator(operator);
    } else if (action === "decimal") {
      nkAddDecimal();
    } else if (action === "equals") {
      nkEquals();
    } else if (action === "clear") {
      nkClear();
    } else if (action === "delete") {
      nkDelete();
    } else if (action === "percent") {
      nkPercent();
    }
  });
});

document.addEventListener("keydown", function (event) {
  if (event.ctrlKey || event.metaKey) {
    return;
  }

  let key = event.key;
  let selector = "";

  if (/^[0-9]$/.test(key)) {
    selector = '[data-number="' + key + '"]';
  } else if (key === "+" || key === "-" || key === "*" || key === "/") {
    selector = '[data-operator="' + key + '"]';
  } else if (key === "." || key === ",") {
    selector = '[data-action="decimal"]';
  } else if (key === "Enter" || key === "=") {
    selector = '[data-action="equals"]';
  } else if (key === "Backspace") {
    selector = '[data-action="delete"]';
  } else if (key === "Escape") {
    selector = '[data-action="clear"]';
  } else if (key === "%") {
    selector = '[data-action="percent"]';
  }

  if (selector !== "") {
    event.preventDefault();
    document.querySelector(selector).click();
  }
});

nkShow();
