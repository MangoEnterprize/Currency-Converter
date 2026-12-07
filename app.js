const dialog = document.getElementById("converter-dialog");
const openBtn = document.getElementById("open-btn");
const closeBtn = document.getElementById("close-btn");
const form = document.getElementById("converter-form");
const amountInput = document.getElementById("amount");
const fromSelect = document.getElementById("from-currency");
const toSelect = document.getElementById("to-currency");
const resultBox = document.getElementById("result");

// 1. Open and close the modal popup window
openBtn.addEventListener("click", () => dialog.showModal());
closeBtn.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

// 2. Load available currencies into both dropdowns from Frankfurter v2
async function loadCurrencies() {
  try {
    const res = await fetch("https://api.frankfurter.dev/v2/currencies");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const currencies = await res.json();

    currencies.sort((a, b) => a.iso_code.localeCompare(b.iso_code));

    for (const currency of currencies) {
      const label = `${currency.iso_code} — ${currency.name}`;
      fromSelect.add(new Option(label, currency.iso_code));
      toSelect.add(new Option(label, currency.iso_code));
    }

    fromSelect.value = "USD";
    toSelect.value = "EUR";
    resultBox.textContent = "Choose currencies and click Convert.";
  } catch (err) {
    resultBox.textContent = `Could not load currencies: ${err.message}`;
  }
}

// 3. Fetch the selected pair rate and display the converted total
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const amount = Number(amountInput.value);
  const from = fromSelect.value;
  const to = toSelect.value;

  if (!Number.isFinite(amount) || amount < 0) {
    resultBox.textContent = "Please enter a valid non-negative amount.";
    return;
  }

  if (from === to) {
    const formattedSame = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: to,
    }).format(amount);
    resultBox.textContent = `${formattedSame} (1:1 rate)`;
    return;
  }

  resultBox.textContent = "Converting...";

  try {
    const url = `https://api.frankfurter.dev/v2/rate/${encodeURIComponent(from)}/${encodeURIComponent(to)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Pair unavailable (${res.status})`);

    const data = await res.json();
    const converted = amount * data.rate;

    const formatted = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: to,
    }).format(converted);

    resultBox.textContent = `${formatted} (Rate: ${data.rate} on ${data.date})`;
  } catch (err) {
    resultBox.textContent = `Conversion failed: ${err.message}`;
  }
});

loadCurrencies();
dialog.showModal();