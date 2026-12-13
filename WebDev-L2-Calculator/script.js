// Calculator logic — a small state machine.
// We keep three things in memory:
//   currentValue  -> the number being typed / shown on screen
//   previousValue -> the first number of the calculation
//   operator      -> +, -, * or / waiting to be applied

const screen = document.getElementById("screen");
const history = document.getElementById("history");

let currentValue = "0";
let previousValue = null;
let operator = null;
let waitingForOperand = false;

const operatorSymbols = { "+": "+", "-": "−", "*": "×", "/": "÷" };

function updateDisplay() {
  screen.textContent = currentValue;
  history.textContent =
    previousValue !== null && operator
      ? `${previousValue} ${operatorSymbols[operator]}`
      : "";
}

function inputDigit(digit) {
  if (waitingForOperand) {
    currentValue = digit;
    waitingForOperand = false;
  } else {
    currentValue = currentValue === "0" ? digit : currentValue + digit;
  }
  updateDisplay();
}

function inputDecimal() {
  if (waitingForOperand) {
    currentValue = "0.";
    waitingForOperand = false;
  } else if (!currentValue.includes(".")) {
    currentValue += ".";
  }
  updateDisplay();
}

function calculate(a, b, op) {
  switch (op) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/": return b === 0 ? NaN : a / b;
    default: return b;
  }
}

function formatResult(value) {
  if (Number.isNaN(value)) return "Error";
  // Avoid long floating point tails like 0.30000000000000004
  return String(Math.round(value * 1e10) / 1e10);
}

function handleOperator(nextOperator) {
  const inputValue = parseFloat(currentValue);

  if (previousValue === null) {
    previousValue = inputValue;
  } else if (operator && !waitingForOperand) {
    const result = calculate(previousValue, inputValue, operator);
    currentValue = formatResult(result);
    previousValue = result;
  }

  operator = nextOperator;
  waitingForOperand = true;
  updateDisplay();
}

function handleEquals() {
  if (operator === null || previousValue === null) return;
  const inputValue = parseFloat(currentValue);
  const result = calculate(previousValue, inputValue, operator);
  history.textContent =
    `${previousValue} ${operatorSymbols[operator]} ${inputValue} =`;
  currentValue = formatResult(result);
  previousValue = null;
  operator = null;
  waitingForOperand = true;
  screen.textContent = currentValue;
}

function clearAll() {
  currentValue = "0";
  previousValue = null;
  operator = null;
  waitingForOperand = false;
  updateDisplay();
}

function backspace() {
  if (waitingForOperand) return;
  currentValue = currentValue.length > 1 ? currentValue.slice(0, -1) : "0";
  updateDisplay();
}

function percent() {
  currentValue = formatResult(parseFloat(currentValue) / 100);
  updateDisplay();
}

document.querySelector(".keys").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.digit) inputDigit(button.dataset.digit);
  else if (button.dataset.operator) handleOperator(button.dataset.operator);
  else if (button.dataset.action === "decimal") inputDecimal();
  else if (button.dataset.action === "equals") handleEquals();
  else if (button.dataset.action === "clear") clearAll();
  else if (button.dataset.action === "backspace") backspace();
  else if (button.dataset.action === "percent") percent();
});

// Keyboard support
document.addEventListener("keydown", (event) => {
  if (/^[0-9]$/.test(event.key)) inputDigit(event.key);
  else if (["+", "-", "*", "/"].includes(event.key)) handleOperator(event.key);
  else if (event.key === ".") inputDecimal();
  else if (event.key === "Enter" || event.key === "=") handleEquals();
  else if (event.key === "Escape") clearAll();
  else if (event.key === "Backspace") backspace();
  else if (event.key === "%") percent();
});

updateDisplay();
