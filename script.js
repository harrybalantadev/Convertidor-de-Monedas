const convertBtn = document.querySelector(".convert-btn");
const resetBtn = document.querySelector(".reset-btn");
const currencySelect = document.querySelector(".currency-select");
const historyList = document.querySelector(".history");
const inputCurrency = document.querySelector(".input-currency");
const valueToConvertEl = document.querySelector(".currency-value-to-convert");
const convertedValueEl = document.querySelector(".currency-value");
const currencyNameEl = document.getElementById("currency-name");

const fiatCurrencies = {
  USD: "Dólar Americano",
  EUR: "Euro",
  GBP: "Libra Esterlina",
  JPY: "Yen Japonés",
  CAD: "Dólar Canadiense",
  AUD: "Dólar Australiano"
};

const fallbackRates = {
  USD: 0.00026,
  EUR: 0.00024,
  GBP: 0.00021,
  JPY: 34.5,
  CAD: 0.00034,
  AUD: 0.00038
};

convertBtn.disabled = true;

async function loadCurrencies() {
  try {
    const res = await fetch("https://api.coinbase.com/v2/currencies");
    const data = await res.json();
    const currencies = data.data;

    for (const code in fiatCurrencies) {
      const option = document.createElement("option");
      option.value = code;
      option.textContent = `${fiatCurrencies[code]} (${code})`;
      currencySelect.appendChild(option);
    }
  } catch {
    for (const code in fiatCurrencies) {
      const option = document.createElement("option");
      option.value = code;
      option.textContent = `${fiatCurrencies[code]} (${code})`;
      currencySelect.appendChild(option);
    }
  } finally {
    convertBtn.disabled = false;
  }
}

async function getFiatRates() {
  try {
    const res = await fetch("https://api.exchangerate.host/latest?base=COP");
    const data = await res.json();
    return data.rates || fallbackRates;
  } catch {
    return fallbackRates;
  }
}

async function convertValue() {
  let inputValue = parseFloat(inputCurrency.value.replace(/,/g, ""));
  if (isNaN(inputValue) || inputValue <= 0) {
    alert("Ingrese un número válido");
    return;
  }

  const selectedCurrency = currencySelect.value;
  const rates = await getFiatRates();
  const rate = rates[selectedCurrency] || fallbackRates[selectedCurrency] || 1;
  const convertedValue = inputValue * rate;

  valueToConvertEl.innerText = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP"
  }).format(inputValue);

  convertedValueEl.innerText = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: selectedCurrency
  }).format(convertedValue);

  currencyNameEl.innerText = fiatCurrencies[selectedCurrency] || selectedCurrency;

  addToHistory(inputValue, convertedValue, selectedCurrency);
}

function addToHistory(cop, converted, currencyCode) {
  const li = document.createElement("li");
  li.innerHTML = `
    <span>${new Intl.NumberFormat("es-CO",{style:"currency",currency:"COP"}).format(cop)}</span>
    <span>→</span>
    <span>${new Intl.NumberFormat("en-US",{style:"currency",currency:currencyCode}).format(converted)}</span>
  `;
  historyList.prepend(li);
}

resetBtn.addEventListener("click", () => {
  inputCurrency.value = "";
  valueToConvertEl.innerText = "$0";
  convertedValueEl.innerText = "$0";
  currencyNameEl.innerText = "Dólar Americano";
  historyList.innerHTML = "";
});

convertBtn.addEventListener("click", convertValue);

loadCurrencies();




