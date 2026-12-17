/**
 * DigiCir Lab — Core Simulation & Logic Engine
 * Digital Electronics & Microprocessors Laboratory (DEAM)
 * Plain JavaScript (Vanilla ES6+)
 */

// ============================================================================
// 1. Navigation & Tab Switching
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initTab1Modules();
  initTab2Modules();
  initTab3Modules();
});

function initNavigation() {
  const navBtns = document.querySelectorAll('#mainNavTabs .nav-link-btn');
  const moduleCards = document.querySelectorAll('.module-card');
  const tabPanes = document.querySelectorAll('.tab-pane');

  function switchMainTab(targetTabId) {
    // Update nav buttons
    navBtns.forEach(btn => {
      if (btn.dataset.tabTarget === targetTabId) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Update hero module cards
    moduleCards.forEach(card => {
      if (card.dataset.tabTarget === targetTabId) {
        card.classList.add('active-tab-card');
      } else {
        card.classList.remove('active-tab-card');
      }
    });

    // Show active tab pane
    tabPanes.forEach(pane => {
      if (pane.id === targetTabId) {
        pane.classList.add('active');
      } else {
        pane.classList.remove('active');
      }
    });

    // If switching to tab1, refresh K-Map overlay dimensions
    if (targetTabId === 'tab1') {
      setTimeout(renderKMapGrid, 40);
    }

    // Auto-scroll to top of workbench when switching from module cards
    const workbench = document.getElementById('workbenchContainer');
    if (workbench) {
      workbench.scrollIntoView({ behavior: 'smooth' });
    }
  }

  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      switchMainTab(btn.dataset.tabTarget);
    });
  });

  moduleCards.forEach(card => {
    card.addEventListener('click', () => {
      switchMainTab(card.dataset.tabTarget);
    });
  });
}

// ============================================================================
// PART 1: TAB 1 — NUMBER SYSTEMS, DIGITAL CODES & BOOLEAN LOGIC
// ============================================================================

function initTab1Modules() {
  runNumberConversion();
  runBCDConversion();
  initExcess3Table();
  runExcess3Conversion();
  runGrayConversion();
  initSopTruthTable();
  initKMap();
}

// ----------------------------------------------------------------------------
// 1.1 Number System Converter
// ----------------------------------------------------------------------------

function setNumberPreset(val, base) {
  document.getElementById('numInputVal').value = val;
  document.getElementById('numSourceBase').value = base;
  runNumberConversion();
}

function runNumberConversion() {
  const inputStr = document.getElementById('numInputVal').value.trim();
  const sourceBase = parseInt(document.getElementById('numSourceBase').value, 10);
  const consoleElem = document.getElementById('numStepsConsole');

  if (!inputStr) {
    consoleElem.innerHTML = `<div class="console-row"><span class="console-val logic-0">Please enter a valid number.</span></div>`;
    return;
  }

  // Parse to decimal
  const decimalVal = parseInt(inputStr, sourceBase);

  if (isNaN(decimalVal) || decimalVal < 0) {
    consoleElem.innerHTML = `<div class="console-row"><span class="console-val logic-0">Error: Invalid characters for Base ${sourceBase}.</span></div>`;
    return;
  }

  // Compute standard representations
  const binStr = decimalVal.toString(2);
  const octStr = decimalVal.toString(8);
  const hexStr = decimalVal.toString(16).toUpperCase();

  document.getElementById('resDec').textContent = decimalVal.toLocaleString();
  document.getElementById('resBin').textContent = binStr;
  document.getElementById('resOct').textContent = octStr;
  document.getElementById('resHex').textContent = hexStr;

  // Build Step-by-Step Derivation Output
  let stepsHtml = '';

  // Step 1: Base to Decimal verification
  stepsHtml += `<div class="console-row"><span class="console-key">// STEP 1:</span><span class="console-val">Parse Base-${sourceBase} Input "${inputStr}" to Decimal</span></div>`;
  if (sourceBase === 10) {
    stepsHtml += `<div class="console-row"><span class="console-key">Decimal Identity:</span><span class="console-val highlight">${decimalVal}</span></div>`;
  } else {
    let expansionTerms = [];
    const len = inputStr.length;
    for (let i = 0; i < len; i++) {
      const char = inputStr[len - 1 - i];
      const digitVal = parseInt(char, sourceBase);
      expansionTerms.push(`(${digitVal} × ${sourceBase}<sup>${i}</sup>)`);
    }
    stepsHtml += `<div class="console-row"><span class="console-key">Positional Sum:</span><span class="console-val">${expansionTerms.reverse().join(' + ')} = ${decimalVal}</span></div>`;
  }

  // Step 2: Decimal to Binary (Successive Division by 2)
  stepsHtml += `<div class="console-row"><span class="console-key">// STEP 2:</span><span class="console-val">Successive Division by 2 for Binary</span></div>`;
  let tempDec = decimalVal;
  let divSteps = [];
  if (tempDec === 0) {
    divSteps.push('0 ÷ 2 = 0 remainder 0');
  } else {
    while (tempDec > 0) {
      const rem = tempDec % 2;
      const quot = Math.floor(tempDec / 2);
      divSteps.push(`${tempDec} ÷ 2 = ${quot} remainder <b style="color:var(--accent-secondary);">${rem}</b>`);
      tempDec = quot;
    }
  }
  divSteps.forEach(step => {
    stepsHtml += `<div class="console-row"><span class="console-key">Divide:</span><span class="console-val">${step}</span></div>`;
  });
  stepsHtml += `<div class="console-row"><span class="console-key">Read Remainders (Bottom-Up):</span><span class="console-val highlight">${binStr}₂</span></div>`;

  // Step 3: Octal & Hex Grouping Method
  stepsHtml += `<div class="console-row"><span class="console-key">// STEP 3:</span><span class="console-val">Binary Nibble & Triad Grouping</span></div>`;
  // Hex nibbles (groups of 4)
  let padBinHex = binStr;
  while (padBinHex.length % 4 !== 0) padBinHex = '0' + padBinHex;
  const hexNibbles = padBinHex.match(/.{1,4}/g) || [];
  const hexStepStr = hexNibbles.map(nib => `${nib}₂ (${parseInt(nib, 2).toString(16).toUpperCase()})`).join(' · ');
  stepsHtml += `<div class="console-row"><span class="console-key">Hex 4-Bit Groups:</span><span class="console-val">${hexStepStr} ⇒ ${hexStr}₁₆</span></div>`;

  // Octal triads (groups of 3)
  let padBinOct = binStr;
  while (padBinOct.length % 3 !== 0) padBinOct = '0' + padBinOct;
  const octTriads = padBinOct.match(/.{1,3}/g) || [];
  const octStepStr = octTriads.map(tri => `${tri}₂ (${parseInt(tri, 2).toString(8)})`).join(' · ');
  stepsHtml += `<div class="console-row"><span class="console-key">Octal 3-Bit Groups:</span><span class="console-val">${octStepStr} ⇒ ${octStr}₈</span></div>`;

  consoleElem.innerHTML = stepsHtml;
}

// ----------------------------------------------------------------------------
// 1.2 BCD (Binary Coded Decimal) Converter
// ----------------------------------------------------------------------------

function setBcdPreset(val) {
  document.getElementById('bcdInputVal').value = val;
  runBCDConversion();
}

document.getElementById('bcdInputVal')?.addEventListener('input', runBCDConversion);

function runBCDConversion() {
  const val = parseInt(document.getElementById('bcdInputVal').value, 10);
  const container = document.getElementById('bcdNibblesContainer');
  const consoleElem = document.getElementById('bcdConsoleOutput');

  if (isNaN(val) || val < 0) {
    container.innerHTML = '<span style="color:var(--accent-rose); font-family:var(--font-mono);">Please input a positive decimal integer.</span>';
    consoleElem.innerHTML = '';
    return;
  }

  const digits = val.toString().split('');
  let cardsHtml = '';
  let consoleHtml = '';
  let allBcdBits = [];

  digits.forEach((digitChar, idx) => {
    const d = parseInt(digitChar, 10);
    const bcd4 = d.toString(2).padStart(4, '0');
    allBcdBits.push(bcd4);

    cardsHtml += `
      <div class="nibble-card">
        <span style="font-size:0.7rem; color:var(--text-muted); font-family:var(--font-mono);">DIGIT [${digits.length - 1 - idx}]</span>
        <span class="nibble-digit">${d}</span>
        <span class="nibble-bits">${bcd4}</span>
        <span style="font-size:0.68rem; color:var(--text-dim); font-family:var(--font-mono);">(8421)</span>
      </div>
    `;

    consoleHtml += `
      <div class="console-row">
        <span class="console-key">Digit ${d}:</span>
        <span class="console-val">${d} × 10<sup>${digits.length - 1 - idx}</sup> → 8421 BCD: <b style="color:var(--accent-secondary);">${bcd4}</b></span>
      </div>
    `;
  });

  container.innerHTML = cardsHtml;
  consoleHtml += `
    <div class="console-row">
      <span class="console-key">Aggregated BCD:</span>
      <span class="console-val highlight">${allBcdBits.join(' ')}</span>
    </div>
  `;
  consoleElem.innerHTML = consoleHtml;
}

// ----------------------------------------------------------------------------
// 1.3 Excess-3 Code Converter
// ----------------------------------------------------------------------------

function initExcess3Table() {
  const tbody = document.getElementById('xs3RefTableBody');
  if (!tbody) return;
  let html = '';
  for (let i = 0; i <= 9; i++) {
    const bcd = i.toString(2).padStart(4, '0');
    const xs3 = (i + 3).toString(2).padStart(4, '0');
    html += `
      <tr>
        <td>${i}</td>
        <td>${bcd}</td>
        <td style="color:var(--accent-primary);">+ 0011</td>
        <td style="color:var(--accent-secondary); font-weight:700;">${xs3}</td>
      </tr>
    `;
  }
  tbody.innerHTML = html;
}

function setXs3Preset(val) {
  document.getElementById('xs3InputVal').value = val;
  runExcess3Conversion();
}

function runExcess3Conversion() {
  const dir = document.getElementById('xs3Direction').value;
  const inputStr = document.getElementById('xs3InputVal').value.trim();
  const resultPill = document.getElementById('xs3ResultPill');
  const consoleElem = document.getElementById('xs3ConsoleOutput');

  if (!inputStr) {
    resultPill.textContent = 'Enter value';
    consoleElem.innerHTML = '';
    return;
  }

  if (dir === 'dec_to_xs3') {
    const num = parseInt(inputStr, 10);
    if (isNaN(num) || num < 0) {
      resultPill.textContent = 'Invalid Decimal';
      return;
    }
    const digits = num.toString().split('');
    let xs3Result = [];
    let consoleHtml = '';

    digits.forEach((digitStr, idx) => {
      const d = parseInt(digitStr, 10);
      const bcd = d.toString(2).padStart(4, '0');
      const xs3Val = d + 3;
      const xs3Bits = xs3Val.toString(2).padStart(4, '0');
      xs3Result.push(xs3Bits);

      consoleHtml += `
        <div class="console-row">
          <span class="console-key">Digit ${d}:</span>
          <span class="console-val">BCD: ${bcd} + 0011₂ (3) = <b style="color:var(--accent-secondary);">${xs3Bits}</b> (XS-3)</span>
        </div>
      `;
    });

    resultPill.textContent = `Excess-3: ${xs3Result.join(' ')}`;
    resultPill.style.color = 'var(--accent-secondary)';
    consoleElem.innerHTML = consoleHtml;

  } else {
    // Excess-3 to Decimal
    // Expect 4-bit nibbles or continuous stream
    const cleanBits = inputStr.replace(/[^01]/g, '');
    if (cleanBits.length % 4 !== 0) {
      resultPill.textContent = 'Bits must be multiple of 4';
      consoleElem.innerHTML = '<div class="console-row"><span class="console-val logic-0">Excess-3 requires 4-bit nibbles per digit.</span></div>';
      return;
    }

    const nibbles = cleanBits.match(/.{4}/g) || [];
    let decDigits = [];
    let consoleHtml = '';

    for (let nib of nibbles) {
      const val = parseInt(nib, 2);
      const decDigit = val - 3;
      if (decDigit < 0 || decDigit > 9) {
        resultPill.textContent = 'Invalid XS-3 Nibble';
        consoleElem.innerHTML = `<div class="console-row"><span class="console-val logic-0">Nibble ${nib} (${val}) minus 3 is ${decDigit}, outside [0-9].</span></div>`;
        return;
      }
      decDigits.push(decDigit);
      consoleHtml += `
        <div class="console-row">
          <span class="console-key">Nibble ${nib}:</span>
          <span class="console-val">${nib}₂ (${val}) - 0011₂ (3) = <b style="color:var(--accent-secondary);">${decDigit}</b></span>
        </div>
      `;
    }

    resultPill.textContent = `Decimal: ${decDigits.join('')}`;
    resultPill.style.color = 'var(--accent-primary)';
    consoleElem.innerHTML = consoleHtml;
  }
}

// ----------------------------------------------------------------------------
// 1.4 Gray Code Converter
// ----------------------------------------------------------------------------

function setGrayPreset(bits) {
  document.getElementById('grayInputVal').value = bits;
  runGrayConversion();
}

function runGrayConversion() {
  const dir = document.getElementById('grayDirection').value;
  const inputBits = document.getElementById('grayInputVal').value.trim().replace(/[^01]/g, '');
  const resultPill = document.getElementById('grayResultPill');
  const consoleElem = document.getElementById('grayStepsConsole');

  if (!inputBits) {
    resultPill.textContent = 'Enter binary stream';
    consoleElem.innerHTML = '';
    return;
  }

  let consoleHtml = '';

  if (dir === 'bin_to_gray') {
    // Binary -> Gray:
    // G[0] = B[0] (MSB)
    // G[i] = B[i-1] ^ B[i]
    let grayArr = [];
    grayArr.push(inputBits[0]);
    consoleHtml += `
      <div class="console-row">
        <span class="console-key">MSB G[0]:</span>
        <span class="console-val">Direct pass from B[0]: <b style="color:var(--accent-secondary);">${inputBits[0]}</b></span>
      </div>
    `;

    for (let i = 1; i < inputBits.length; i++) {
      const bPrev = parseInt(inputBits[i - 1], 10);
      const bCurr = parseInt(inputBits[i], 10);
      const gBit = bPrev ^ bCurr;
      grayArr.push(gBit);
      consoleHtml += `
        <div class="console-row">
          <span class="console-key">Bit G[${i}]:</span>
          <span class="console-val">B[${i-1}] ⊕ B[${i}] = ${bPrev} ⊕ ${bCurr} = <b style="color:var(--accent-secondary);">${gBit}</b></span>
        </div>
      `;
    }

    const grayStr = grayArr.join('');
    resultPill.textContent = `Gray Code: ${grayStr}`;
    resultPill.style.color = 'var(--accent-secondary)';
    consoleElem.innerHTML = consoleHtml;

  } else {
    // Gray -> Binary:
    // B[0] = G[0]
    // B[i] = B[i-1] ^ G[i]
    let binArr = [];
    binArr.push(inputBits[0]);
    consoleHtml += `
      <div class="console-row">
        <span class="console-key">MSB B[0]:</span>
        <span class="console-val">Direct pass from G[0]: <b style="color:var(--accent-primary);">${inputBits[0]}</b></span>
      </div>
    `;

    for (let i = 1; i < inputBits.length; i++) {
      const bPrev = parseInt(binArr[i - 1], 10);
      const gCurr = parseInt(inputBits[i], 10);
      const bBit = bPrev ^ gCurr;
      binArr.push(bBit);
      consoleHtml += `
        <div class="console-row">
          <span class="console-key">Bit B[${i}]:</span>
          <span class="console-val">B[${i-1}] ⊕ G[${i}] = ${bPrev} ⊕ ${gCurr} = <b style="color:var(--accent-primary);">${bBit}</b></span>
        </div>
      `;
    }

    const binStr = binArr.join('');
    resultPill.textContent = `Binary Code: ${binStr}`;
    resultPill.style.color = 'var(--accent-primary)';
    consoleElem.innerHTML = consoleHtml;
  }
}

// ----------------------------------------------------------------------------
// 1.5 SOP & POS from Truth Table Generator
// ----------------------------------------------------------------------------

let currentSopVarCount = 3;
let sopOutputs = []; // Array of length 2^N
let sopTestInputVals = [0, 0, 0, 0];

function initSopTruthTable() {
  currentSopVarCount = parseInt(document.getElementById('sopVarCount').value, 10);
  const rowCount = 1 << currentSopVarCount;

  // Initialize with an interesting function if empty or length changed
  sopOutputs = new Array(rowCount).fill(0);
  // Default to Majority function for 3 vars, or even parity
  for (let i = 0; i < rowCount; i++) {
    const ones = i.toString(2).split('1').length - 1;
    sopOutputs[i] = ones >= Math.ceil(currentSopVarCount / 2) ? 1 : 0;
  }

  // Render input test switches
  renderSopTestSwitches();

  // Render truth table and expressions
  renderSopTableAndExpressions();
}

function renderSopTestSwitches() {
  const container = document.getElementById('sopTestSwitches');
  const varNames = ['A', 'B', 'C', 'D'].slice(0, currentSopVarCount);
  let html = '';

  varNames.forEach((varName, idx) => {
    const val = sopTestInputVals[idx] || 0;
    html += `
      <div class="bit-toggle ${val === 1 ? 'is-1' : 'is-0'}" onclick="toggleSopTestInput(${idx})">
        <span class="bit-label">${varName}:</span>
        <span class="bit-val">${val}</span>
      </div>
    `;
  });
  container.innerHTML = html;
}

function toggleSopTestInput(varIdx) {
  sopTestInputVals[varIdx] = sopTestInputVals[varIdx] === 1 ? 0 : 1;
  renderSopTestSwitches();
  highlightSopActiveRow();
}

function applySopPreset(type) {
  const rowCount = 1 << currentSopVarCount;
  for (let i = 0; i < rowCount; i++) {
    const ones = i.toString(2).split('1').length - 1;
    if (type === 'parity') {
      sopOutputs[i] = ones % 2 === 1 ? 1 : 0;
    } else if (type === 'majority') {
      sopOutputs[i] = ones >= Math.ceil(currentSopVarCount / 2) ? 1 : 0;
    } else if (type === 'all0') {
      sopOutputs[i] = 0;
    } else if (type === 'all1') {
      sopOutputs[i] = 1;
    } else if (type === 'invert') {
      sopOutputs[i] = sopOutputs[i] === 1 ? 0 : 1;
    }
  }
  renderSopTableAndExpressions();
}

function toggleSopOutputRow(rowIdx) {
  sopOutputs[rowIdx] = sopOutputs[rowIdx] === 1 ? 0 : 1;
  renderSopTableAndExpressions();
}

function renderSopTableAndExpressions() {
  const table = document.getElementById('sopTruthTable');
  const varNames = ['A', 'B', 'C', 'D'].slice(0, currentSopVarCount);
  const rowCount = 1 << currentSopVarCount;

  // Header
  let headerHtml = '<thead><tr><th>Row #</th>';
  varNames.forEach(v => { headerHtml += `<th>${v}</th>`; });
  headerHtml += `<th>Output (Y)</th><th>Minterm (m)</th><th>Maxterm (M)</th></tr></thead>`;

  // Body
  let bodyHtml = '<tbody>';
  for (let i = 0; i < rowCount; i++) {
    const bitStr = i.toString(2).padStart(currentSopVarCount, '0');
    const bits = bitStr.split('').map(b => parseInt(b, 10));
    const outVal = sopOutputs[i];

    // Build minterm label (e.g. A'B C)
    let mintermStr = '';
    let maxtermStr = '(';
    varNames.forEach((v, idx) => {
      mintermStr += bits[idx] === 1 ? v : `${v}'`;
      maxtermStr += (bits[idx] === 0 ? v : `${v}'`) + (idx < currentSopVarCount - 1 ? ' + ' : '');
    });
    maxtermStr += ')';

    bodyHtml += `
      <tr id="sop_row_${i}" class="sop-table-row">
        <td>m${i}</td>
        ${bits.map(b => `<td>${b}</td>`).join('')}
        <td class="clickable-cell ${outVal === 1 ? 'val-1' : 'val-0'}" onclick="toggleSopOutputRow(${i})">
          ${outVal}
        </td>
        <td style="color:var(--text-muted); font-size:0.75rem;">${mintermStr}</td>
        <td style="color:var(--text-muted); font-size:0.75rem;">${maxtermStr}</td>
      </tr>
    `;
  }
  bodyHtml += '</tbody>';
  table.innerHTML = headerHtml + bodyHtml;

  // Highlight active row based on test switches
  highlightSopActiveRow();

  // Generate canonical expressions
  computeSopPosExpressions();
}

function highlightSopActiveRow() {
  // calculate decimal index from sopTestInputVals
  let activeIndex = 0;
  for (let i = 0; i < currentSopVarCount; i++) {
    activeIndex = (activeIndex << 1) | (sopTestInputVals[i] || 0);
  }

  const rows = document.querySelectorAll('.sop-table-row');
  rows.forEach(r => r.classList.remove('active-row'));

  const activeRow = document.getElementById(`sop_row_${activeIndex}`);
  if (activeRow) {
    activeRow.classList.add('active-row');
  }
}

function computeSopPosExpressions() {
  const varNames = ['A', 'B', 'C', 'D'].slice(0, currentSopVarCount);
  const rowCount = 1 << currentSopVarCount;

  let minterms = [];
  let maxterms = [];
  let sopTerms = [];
  let posTerms = [];

  for (let i = 0; i < rowCount; i++) {
    const bitStr = i.toString(2).padStart(currentSopVarCount, '0');
    const bits = bitStr.split('').map(b => parseInt(b, 10));

    if (sopOutputs[i] === 1) {
      minterms.push(i);
      let term = '';
      varNames.forEach((v, idx) => {
        term += bits[idx] === 1 ? v : `${v}'`;
      });
      sopTerms.push(term);
    } else {
      maxterms.push(i);
      let term = '(';
      varNames.forEach((v, idx) => {
        term += (bits[idx] === 0 ? v : `${v}'`) + (idx < currentSopVarCount - 1 ? ' + ' : '');
      });
      term += ')';
      posTerms.push(term);
    }
  }

  // Minterm notation
  document.getElementById('sopMintermNotation').textContent = `F = Σm(${minterms.join(', ')})`;
  document.getElementById('sopExpandedExpr').textContent = sopTerms.length > 0 ? `F = ${sopTerms.join(' + ')}` : 'F = 0';

  // Maxterm notation
  document.getElementById('posMaxtermNotation').textContent = `F = ΠM(${maxterms.join(', ')})`;
  document.getElementById('posExpandedExpr').textContent = posTerms.length > 0 ? `F = ${posTerms.join(' · ')}` : 'F = 1';

  // Metrics console
  const consoleElem = document.getElementById('sopMetricsConsole');
  consoleElem.innerHTML = `
    <div class="console-row"><span class="console-key">Total Rows:</span><span class="console-val">${rowCount}</span></div>
    <div class="console-row"><span class="console-key">Minterms Count (|1|):</span><span class="console-val logic-1">${minterms.length}</span></div>
    <div class="console-row"><span class="console-key">Maxterms Count (|0|):</span><span class="console-val logic-0">${maxterms.length}</span></div>
    <div class="console-row"><span class="console-key">Duality:</span><span class="console-val">Σm + ΠM = 2<sup>${currentSopVarCount}</sup></span></div>
  `;
}

// ----------------------------------------------------------------------------
// 1.6 K-Map (2, 3, 4 Variables) Solver
// ----------------------------------------------------------------------------

let kmapVarCount = 4;
let kmapGridData = []; // flattened array of size 2^N

function initKMap() {
  kmapVarCount = parseInt(document.getElementById('kmapVarSelect').value, 10);
  const totalCells = 1 << kmapVarCount;

  // Initialize grid data with 0s
  kmapGridData = new Array(totalCells).fill(0);

  // Set default minterms (0, 2, 8, 10 for 4 vars - classic 4 corners)
  if (kmapVarCount === 4) {
    [0, 2, 8, 10].forEach(m => { kmapGridData[m] = 1; });
    document.getElementById('kmapMintermInput').value = '0, 2, 8, 10';
  } else if (kmapVarCount === 3) {
    [0, 1, 4, 5].forEach(m => { kmapGridData[m] = 1; });
    document.getElementById('kmapMintermInput').value = '0, 1, 4, 5';
  } else {
    [0, 3].forEach(m => { kmapGridData[m] = 1; });
    document.getElementById('kmapMintermInput').value = '0, 3';
  }

  renderKMapGrid();
}

function clearKMap() {
  kmapGridData.fill(0);
  document.getElementById('kmapMintermInput').value = '';
  renderKMapGrid();
}

function applyMintermsFromInput() {
  const inputStr = document.getElementById('kmapMintermInput').value;
  const parts = inputStr.split(',').map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n));
  const maxMinterm = (1 << kmapVarCount) - 1;

  kmapGridData.fill(0);
  parts.forEach(m => {
    if (m >= 0 && m <= maxMinterm) {
      kmapGridData[m] = 1;
    }
  });

  renderKMapGrid();
}

function applyKMapPreset(type) {
  kmapGridData.fill(0);
  if (kmapVarCount === 4) {
    if (type === 'corners') {
      [0, 2, 8, 10].forEach(m => kmapGridData[m] = 1);
    } else if (type === 'quad_center') {
      [5, 7, 13, 15].forEach(m => kmapGridData[m] = 1);
    } else if (type === 'octet') {
      [0, 1, 2, 3, 4, 5, 6, 7].forEach(m => kmapGridData[m] = 1);
    } else if (type === 'pair') {
      [0, 1].forEach(m => kmapGridData[m] = 1);
    }
  } else if (kmapVarCount === 3) {
    if (type === 'corners') {
      [0, 2, 4, 6].forEach(m => kmapGridData[m] = 1);
    } else if (type === 'quad_center') {
      [1, 3, 5, 7].forEach(m => kmapGridData[m] = 1);
    } else if (type === 'octet') {
      for (let i = 0; i < 8; i++) kmapGridData[i] = 1;
    } else if (type === 'pair') {
      [0, 1].forEach(m => kmapGridData[m] = 1);
    }
  } else {
    if (type === 'pair') {
      [0, 1].forEach(m => kmapGridData[m] = 1);
    } else if (type === 'octet' || type === 'quad_center') {
      for (let i = 0; i < 4; i++) kmapGridData[i] = 1;
    } else {
      [0, 3].forEach(m => kmapGridData[m] = 1);
    }
  }

  // update minterm input text
  let activeList = [];
  kmapGridData.forEach((val, idx) => {
    if (val === 1) activeList.push(idx);
  });
  document.getElementById('kmapMintermInput').value = activeList.join(', ');

  renderKMapGrid();
}

function toggleKMapCell(minterm) {
  kmapGridData[minterm] = kmapGridData[minterm] === 1 ? 0 : 1;

  let activeList = [];
  kmapGridData.forEach((val, idx) => {
    if (val === 1) activeList.push(idx);
  });
  document.getElementById('kmapMintermInput').value = activeList.join(', ');

  renderKMapGrid();
}

// Map coordinates to minterm index using standard Gray code ordering:
// Gray 2-bit order: 00 (0), 01 (1), 11 (3), 10 (2)
const gray2 = [0, 1, 3, 2];

function getMintermIndex(rowGrayIdx, colGrayIdx, varCount) {
  if (varCount === 2) {
    // row is A (0, 1), col is B (0, 1)
    return (rowGrayIdx << 1) | colGrayIdx;
  } else if (varCount === 3) {
    // row is A (0, 1), col is BC (gray2)
    const bc = gray2[colGrayIdx];
    return (rowGrayIdx << 2) | bc;
  } else {
    // 4 vars: row is AB (gray2), col is CD (gray2)
    const ab = gray2[rowGrayIdx];
    const cd = gray2[colGrayIdx];
    return (ab << 2) | cd;
  }
}

function renderKMapGrid() {
  const table = document.getElementById('kmapTable');
  let numRows, numCols, rowLabels, colLabels, cornerLabel;

  if (kmapVarCount === 2) {
    numRows = 2; numCols = 2;
    rowLabels = ['0', '1'];
    colLabels = ['0', '1'];
    cornerLabel = 'A \\ B';
  } else if (kmapVarCount === 3) {
    numRows = 2; numCols = 4;
    rowLabels = ['0', '1'];
    colLabels = ['00', '01', '11', '10'];
    cornerLabel = 'A \\ BC';
  } else {
    numRows = 4; numCols = 4;
    rowLabels = ['00', '01', '11', '10'];
    colLabels = ['00', '01', '11', '10'];
    cornerLabel = 'AB \\ CD';
  }

  // Build table HTML
  let html = `<thead><tr><th>${cornerLabel}</th>`;
  colLabels.forEach(cl => { html += `<th>${cl}</th>`; });
  html += `</tr></thead><tbody>`;

  for (let r = 0; r < numRows; r++) {
    html += `<tr><th>${rowLabels[r]}</th>`;
    for (let c = 0; c < numCols; c++) {
      const minterm = getMintermIndex(r, c, kmapVarCount);
      const val = kmapGridData[minterm];
      html += `
        <td class="kmap-cell ${val === 1 ? 'cell-1' : 'cell-0'}" id="kcell_${r}_${c}" onclick="toggleKMapCell(${minterm})">
          <span class="cell-minterm-tag">${minterm}</span>
          <span>${val}</span>
        </td>
      `;
    }
    html += `</tr>`;
  }
  html += `</tbody>`;
  table.innerHTML = html;

  // Solve groups & prime implicants
  solveAndRenderKMapGroups(numRows, numCols);
}

function solveAndRenderKMapGroups(numRows, numCols) {
  const overlayLayer = document.getElementById('kmapOverlayLayer');
  overlayLayer.innerHTML = '';

  // Get active minterms
  const ones = [];
  kmapGridData.forEach((v, idx) => { if (v === 1) ones.push(idx); });

  const groupsConsole = document.getElementById('kmapGroupsConsole');
  const exprPill = document.getElementById('kmapMinimizedExpr');

  if (ones.length === 0) {
    exprPill.textContent = 'F = 0';
    groupsConsole.innerHTML = '<div class="console-row"><span class="console-val">No minterms active (All 0s).</span></div>';
    return;
  }

  const totalCells = 1 << kmapVarCount;
  if (ones.length === totalCells) {
    exprPill.textContent = 'F = 1';
    groupsConsole.innerHTML = '<div class="console-row"><span class="console-val logic-1">All cells active ⇒ Tautology (1).</span></div>';
    return;
  }

  // Karnaugh grouping solver:
  // Identify candidate power-of-2 rectangle groups (wrapping around edges)
  const candidateGroups = findValidKMapGroups(numRows, numCols);

  // Cover all ones with minimal essential groups
  const selectedGroups = selectEssentialKMapGroups(candidateGroups, ones);

  // Render group overlay boxes on the grid
  renderKMapOverlayBoxes(selectedGroups, numRows, numCols);

  // Generate minimized algebraic expression
  let termList = [];
  let consoleHtml = '';

  selectedGroups.forEach((grp, idx) => {
    const term = getGroupAlgebraicTerm(grp.minterms, kmapVarCount);
    termList.push(term);
    const colorClass = `kmap-grp-${idx % 5}`;

    consoleHtml += `
      <div class="console-row">
        <span class="console-key">
          <span class="group-legend-item">
            <span class="group-legend-color ${colorClass}"></span>
            Group ${idx + 1} (Size ${grp.minterms.length})
          </span>
        </span>
        <span class="console-val highlight">m(${grp.minterms.join(',')}) ⇒ <b>${term}</b></span>
      </div>
    `;
  });

  groupsConsole.innerHTML = consoleHtml;
  exprPill.textContent = `F = ${termList.join(' + ')}`;
}

// Find all valid 2^k rectangular groups on the toroidal grid
function findValidKMapGroups(numRows, numCols) {
  const groups = [];
  const possibleHeights = kmapVarCount === 4 ? [4, 2, 1] : (kmapVarCount === 3 ? [2, 1] : [2, 1]);
  const possibleWidths = kmapVarCount === 4 ? [4, 2, 1] : (kmapVarCount === 3 ? [4, 2, 1] : [2, 1]);

  for (let h of possibleHeights) {
    for (let w of possibleWidths) {
      const size = h * w;
      // Must be a power of 2
      if ((size & (size - 1)) !== 0) continue;

      for (let r = 0; r < numRows; r++) {
        for (let c = 0; c < numCols; c++) {
          let mintermsInGroup = [];
          let allOnes = true;

          for (let dr = 0; dr < h; dr++) {
            for (let dc = 0; dc < w; dc++) {
              const rr = (r + dr) % numRows;
              const cc = (c + dc) % numCols;
              const m = getMintermIndex(rr, cc, kmapVarCount);
              mintermsInGroup.push(m);
              if (kmapGridData[m] !== 1) {
                allOnes = false;
                break;
              }
            }
            if (!allOnes) break;
          }

          if (allOnes) {
            mintermsInGroup.sort((a, b) => a - b);
            // Check if already found
            const key = mintermsInGroup.join(',');
            if (!groups.some(g => g.key === key)) {
              groups.push({
                r, c, h, w,
                minterms: mintermsInGroup,
                key: key,
                size: size
              });
            }
          }
        }
      }
    }
  }

  // Sort groups by descending size (largest groups first)
  groups.sort((a, b) => b.size - a.size);
  return groups;
}

// Greedy selection of essential prime implicants covering all 1s
function selectEssentialKMapGroups(candidates, allOnes) {
  let uncovered = new Set(allOnes);
  let selected = [];

  // Filter out redundant sub-groups that are strictly inside larger groups
  const primeCandidates = [];
  for (let grp of candidates) {
    let isSubset = false;
    for (let other of candidates) {
      if (other.size > grp.size && grp.minterms.every(m => other.minterms.includes(m))) {
        isSubset = true;
        break;
      }
    }
    if (!isSubset) {
      primeCandidates.push(grp);
    }
  }

  // Pick candidates covering the most uncovered minterms
  while (uncovered.size > 0 && primeCandidates.length > 0) {
    primeCandidates.sort((a, b) => {
      const aCov = a.minterms.filter(m => uncovered.has(m)).length;
      const bCov = b.minterms.filter(m => uncovered.has(m)).length;
      return bCov - aCov;
    });

    const best = primeCandidates.shift();
    if (!best) break;

    const coversAny = best.minterms.some(m => uncovered.has(m));
    if (coversAny) {
      selected.push(best);
      best.minterms.forEach(m => uncovered.delete(m));
    }
  }

  return selected;
}

function renderKMapOverlayBoxes(groups, numRows, numCols) {
  const overlayLayer = document.getElementById('kmapOverlayLayer');
  overlayLayer.innerHTML = '';

  // Get cell dimensions from DOM
  const sampleCell = document.getElementById('kcell_0_0');
  const gridWrap = document.getElementById('kmapGridWrap');
  if (!gridWrap) return;
  const wrapRect = gridWrap.getBoundingClientRect();
  const cellRect = sampleCell.getBoundingClientRect();

  let cellWidth = cellRect.width;
  let cellHeight = cellRect.height;
  let offsetLeft = cellRect.left - wrapRect.left;
  let offsetTop = cellRect.top - wrapRect.top;

  if (cellWidth === 0 || isNaN(cellWidth)) {
    cellWidth = sampleCell.offsetWidth || 52;
    cellHeight = sampleCell.offsetHeight || 52;
    offsetLeft = sampleCell.offsetLeft || 45;
    offsetTop = sampleCell.offsetTop || 35;
  }

  // Clear previous cell group classes
  const allCells = document.querySelectorAll('.kmap-cell');
  allCells.forEach(td => {
    td.classList.remove('in-group-0', 'in-group-1', 'in-group-2', 'in-group-3', 'in-group-4');
  });

  groups.forEach((grp, idx) => {
    const colorClass = `kmap-grp-${idx % 5}`;

    // Tag individual cells in this group
    for (let dr = 0; dr < grp.h; dr++) {
      for (let dc = 0; dc < grp.w; dc++) {
        const rr = (grp.r + dr) % numRows;
        const cc = (grp.c + dc) % numCols;
        const td = document.getElementById(`kcell_${rr}_${cc}`);
        if (td) td.classList.add(`in-group-${idx % 5}`);
      }
    }

    const isWrappedH = grp.c + grp.w > numCols;
    const isWrappedV = grp.r + grp.h > numRows;

    const mainW = (isWrappedH ? numCols - grp.c : grp.w) * cellWidth - 6;
    const mainH = (isWrappedV ? numRows - grp.r : grp.h) * cellHeight - 6;
    const wrapW = isWrappedH ? (grp.c + grp.w - numCols) * cellWidth - 6 : 0;
    const wrapH = isWrappedV ? (grp.r + grp.h - numRows) * cellHeight - 6 : 0;

    // 1. Primary box
    const box1 = document.createElement('div');
    box1.className = `kmap-group-box ${colorClass}`;
    box1.style.left = `${offsetLeft + grp.c * cellWidth + 3}px`;
    box1.style.top = `${offsetTop + grp.r * cellHeight + 3}px`;
    box1.style.width = `${mainW}px`;
    box1.style.height = `${mainH}px`;
    overlayLayer.appendChild(box1);

    // 2. Horizontal wrap box (top right / left wrap)
    if (isWrappedH) {
      const box2 = document.createElement('div');
      box2.className = `kmap-group-box ${colorClass}`;
      box2.style.left = `${offsetLeft + 3}px`;
      box2.style.top = `${offsetTop + grp.r * cellHeight + 3}px`;
      box2.style.width = `${wrapW}px`;
      box2.style.height = `${mainH}px`;
      overlayLayer.appendChild(box2);
    }

    // 3. Vertical wrap box
    if (isWrappedV) {
      const box3 = document.createElement('div');
      box3.className = `kmap-group-box ${colorClass}`;
      box3.style.left = `${offsetLeft + grp.c * cellWidth + 3}px`;
      box3.style.top = `${offsetTop + 3}px`;
      box3.style.width = `${mainW}px`;
      box3.style.height = `${wrapH}px`;
      overlayLayer.appendChild(box3);
    }

    // 4. Dual wrap box (e.g. 4 corners)
    if (isWrappedH && isWrappedV) {
      const box4 = document.createElement('div');
      box4.className = `kmap-group-box ${colorClass}`;
      box4.style.left = `${offsetLeft + 3}px`;
      box4.style.top = `${offsetTop + 3}px`;
      box4.style.width = `${wrapW}px`;
      box4.style.height = `${wrapH}px`;
      overlayLayer.appendChild(box4);
    }
  });
}

// Convert a minterm list to a simplified boolean product term
function getGroupAlgebraicTerm(minterms, varCount) {
  const varNames = ['A', 'B', 'C', 'D'].slice(0, varCount);
  let term = '';

  for (let bitIdx = 0; bitIdx < varCount; bitIdx++) {
    // Check if bit is constant across all minterms
    const shift = varCount - 1 - bitIdx;
    let firstVal = (minterms[0] >> shift) & 1;
    let isConstant = true;

    for (let m of minterms) {
      if (((m >> shift) & 1) !== firstVal) {
        isConstant = false;
        break;
      }
    }

    if (isConstant) {
      term += firstVal === 1 ? varNames[bitIdx] : `${varNames[bitIdx]}'`;
    }
  }

  return term === '' ? '1' : term;
}

// ============================================================================
// PART 2: TAB 2 — COMBINATIONAL DIGITAL CIRCUITS
// ============================================================================

// State holder for all combinational inputs
const combState = {
  ha_a: 0, ha_b: 0,
  fa_a: 0, fa_b: 0, fa_cin: 0,
  hs_a: 0, hs_b: 0,
  fs_a: 0, fs_b: 0, fs_bin: 0,
  mux_mode: '4to1',
  mux4_s1: 0, mux4_s0: 0,
  mux4_i0: 0, mux4_i1: 1, mux4_i2: 0, mux4_i3: 1,
  mux2_s0: 0,
  mux2_i0: 0, mux2_i1: 1,
  demux_din: 1, demux_s1: 0, demux_s0: 0,
  codec_subtab: 'encoder',
  enc_d0: 0, enc_d1: 0, enc_d2: 1, enc_d3: 0,
  dec_en: 1, dec_a: 0, dec_b: 0,
};

function initTab2Modules() {
  updateHalfAdder();
  updateFullAdder();
  updateHalfSubtractor();
  updateFullSubtractor();
  updateMux4to1();
  updateMux2to1();
  updateDemultiplexer();
  updatePriorityEncoder();
  updateDecoder();
  runBCDAdder();
}

function toggleBit(key) {
  combState[key] = combState[key] === 1 ? 0 : 1;
  const sw = document.getElementById(`sw_${key}`);
  const valElem = document.getElementById(`val_${key}`);

  if (sw && valElem) {
    if (combState[key] === 1) {
      sw.classList.remove('is-0');
      sw.classList.add('is-1');
      valElem.textContent = '1';
    } else {
      sw.classList.remove('is-1');
      sw.classList.add('is-0');
      valElem.textContent = '0';
    }
  }

  // Trigger relevant updates
  if (key.startsWith('ha_')) updateHalfAdder();
  else if (key.startsWith('fa_')) updateFullAdder();
  else if (key.startsWith('hs_')) updateHalfSubtractor();
  else if (key.startsWith('fs_')) updateFullSubtractor();
  else if (key.startsWith('mux4_')) updateMux4to1();
  else if (key.startsWith('mux2_')) updateMux2to1();
  else if (key.startsWith('demux_')) updateDemultiplexer();
  else if (key.startsWith('enc_')) updatePriorityEncoder();
  else if (key.startsWith('dec_')) updateDecoder();
}

function setWireSignal(wireId, isOne, isAmber = false) {
  const wire = document.getElementById(wireId);
  if (!wire) return;
  wire.classList.remove('signal-1', 'signal-0', 'signal-amber');
  if (isAmber && isOne) {
    wire.classList.add('signal-amber');
  } else if (isOne) {
    wire.classList.add('signal-1');
  } else {
    wire.classList.add('signal-0');
  }
}

function setLedState(ledId, textId, isOne) {
  const led = document.getElementById(ledId);
  const txt = document.getElementById(textId);
  if (led) {
    led.classList.remove('led-1', 'led-0');
    led.classList.add(isOne ? 'led-1' : 'led-0');
  }
  if (txt) {
    txt.classList.remove('is-1', 'is-0');
    txt.classList.add(isOne ? 'is-1' : 'is-0');
    txt.textContent = isOne ? '1' : '0';
  }
}

// ----------------------------------------------------------------------------
// 2.1 Half Adder
// ----------------------------------------------------------------------------

function setHAInputs(a, b) {
  combState.ha_a = a; combState.ha_b = b;
  syncBitToggle('ha_a', a);
  syncBitToggle('ha_b', b);
  updateHalfAdder();
}

function updateHalfAdder() {
  const a = combState.ha_a;
  const b = combState.ha_b;
  const sum = a ^ b;
  const carry = a & b;

  // Wires
  setWireSignal('ha_wire_a1', a === 1);
  setWireSignal('ha_wire_b1', b === 1);
  setWireSignal('ha_wire_a2', a === 1);
  setWireSignal('ha_wire_b2', b === 1);
  setWireSignal('ha_wire_sum', sum === 1);
  setWireSignal('ha_wire_carry', carry === 1, true);

  // LEDs
  setLedState('led_ha_sum', 'txt_ha_sum', sum === 1);
  setLedState('led_ha_carry', 'txt_ha_carry', carry === 1);

  // Truth table active row
  const activeRowIdx = (a << 1) | b;
  for (let i = 0; i < 4; i++) {
    const row = document.getElementById(`ha_row_${i}`);
    if (row) row.classList.toggle('active-row', i === activeRowIdx);
  }
}

// ----------------------------------------------------------------------------
// 2.2 Full Adder
// ----------------------------------------------------------------------------

function setFAInputs(a, b, cin) {
  combState.fa_a = a; combState.fa_b = b; combState.fa_cin = cin;
  syncBitToggle('fa_a', a);
  syncBitToggle('fa_b', b);
  syncBitToggle('fa_cin', cin);
  updateFullAdder();
}

function updateFullAdder() {
  const a = combState.fa_a;
  const b = combState.fa_b;
  const cin = combState.fa_cin;

  const xor1 = a ^ b;
  const and1 = a & b;
  const sum = xor1 ^ cin;
  const and2 = xor1 & cin;
  const cout = and1 | and2;

  // Wires
  setWireSignal('fa_w_a', a === 1);
  setWireSignal('fa_w_b', b === 1);
  setWireSignal('fa_w_cin', cin === 1);
  setWireSignal('fa_w_a_branch', a === 1);
  setWireSignal('fa_w_b_branch', b === 1);
  setWireSignal('fa_w_xor1', xor1 === 1);
  setWireSignal('fa_w_xor1_branch', xor1 === 1);
  setWireSignal('fa_w_cin_branch', cin === 1);
  setWireSignal('fa_w_and1', and1 === 1);
  setWireSignal('fa_w_and2', and2 === 1);
  setWireSignal('fa_w_sum', sum === 1);
  setWireSignal('fa_w_cout', cout === 1, true);

  // LEDs
  setLedState('led_fa_sum', 'txt_fa_sum', sum === 1);
  setLedState('led_fa_cout', 'txt_fa_cout', cout === 1);

  // Truth table active row
  const activeRowIdx = (a << 2) | (b << 1) | cin;
  for (let i = 0; i < 8; i++) {
    const row = document.getElementById(`fa_row_${i}`);
    if (row) row.classList.toggle('active-row', i === activeRowIdx);
  }
}

// ----------------------------------------------------------------------------
// 2.3 Subtractors
// ----------------------------------------------------------------------------

function switchSubtractorSubTab(tab) {
  const halfView = document.getElementById('subtractorHalfView');
  const fullView = document.getElementById('subtractorFullView');
  const tabs = document.querySelectorAll('#modSubtractor .terminal-subtab');

  if (tab === 'half') {
    halfView.style.display = 'grid';
    fullView.style.display = 'none';
    tabs[0].classList.add('active');
    tabs[1].classList.remove('active');
    updateHalfSubtractor();
  } else {
    halfView.style.display = 'none';
    fullView.style.display = 'grid';
    tabs[0].classList.remove('active');
    tabs[1].classList.add('active');
    updateFullSubtractor();
  }
}

function setHSInputs(a, b) {
  combState.hs_a = a; combState.hs_b = b;
  syncBitToggle('hs_a', a);
  syncBitToggle('hs_b', b);
  updateHalfSubtractor();
}

function updateHalfSubtractor() {
  const a = combState.hs_a;
  const b = combState.hs_b;
  const diff = a ^ b;
  const notA = a === 1 ? 0 : 1;
  const borrow = notA & b;

  // Wires
  setWireSignal('hs_wire_a1', a === 1);
  setWireSignal('hs_wire_b1', b === 1);
  setWireSignal('hs_wire_a2', a === 1);
  setWireSignal('hs_wire_nota', notA === 1);
  setWireSignal('hs_wire_b2', b === 1);
  setWireSignal('hs_wire_diff', diff === 1);
  setWireSignal('hs_wire_borrow', borrow === 1, true);

  // LEDs
  setLedState('led_hs_diff', 'txt_hs_diff', diff === 1);
  setLedState('led_hs_borrow', 'txt_hs_borrow', borrow === 1);

  // Table active row
  const activeRowIdx = (a << 1) | b;
  for (let i = 0; i < 4; i++) {
    const row = document.getElementById(`hs_row_${i}`);
    if (row) row.classList.toggle('active-row', i === activeRowIdx);
  }
}

function setFSInputs(a, b, bin) {
  combState.fs_a = a; combState.fs_b = b; combState.fs_bin = bin;
  syncBitToggle('fs_a', a);
  syncBitToggle('fs_b', b);
  syncBitToggle('fs_bin', bin);
  updateFullSubtractor();
}

function updateFullSubtractor() {
  const a = combState.fs_a;
  const b = combState.fs_b;
  const bin = combState.fs_bin;

  const notA = a === 1 ? 0 : 1;
  const xorAB = a ^ b;
  const notXorAB = xorAB === 1 ? 0 : 1;

  const diff = xorAB ^ bin;
  const bout = (notA & b) | (bin & notXorAB);

  // LEDs
  setLedState('led_fs_diff', 'txt_fs_diff', diff === 1);
  setLedState('led_fs_bout', 'txt_fs_bout', bout === 1);

  // Table active row
  const activeRowIdx = (a << 2) | (b << 1) | bin;
  for (let i = 0; i < 8; i++) {
    const row = document.getElementById(`fs_row_${i}`);
    if (row) row.classList.toggle('active-row', i === activeRowIdx);
  }
}

// ----------------------------------------------------------------------------
// 2.4 Multiplexer (2:1 and 4:1)
// ----------------------------------------------------------------------------

function switchMuxMode(mode) {
  combState.mux_mode = mode;
  const tabs = document.querySelectorAll('#modMux .terminal-subtab');
  const view4 = document.getElementById('mux4to1View');
  const view2 = document.getElementById('mux2to1View');

  if (mode === '4to1') {
    tabs[0].classList.add('active');
    tabs[1].classList.remove('active');
    if (view4) view4.style.display = 'grid';
    if (view2) view2.style.display = 'none';
    updateMux4to1();
  } else {
    tabs[0].classList.remove('active');
    tabs[1].classList.add('active');
    if (view4) view4.style.display = 'none';
    if (view2) view2.style.display = 'grid';
    updateMux2to1();
  }
}

function updateMux4to1() {
  const s1 = combState.mux4_s1;
  const s0 = combState.mux4_s0;
  const inputs = [combState.mux4_i0, combState.mux4_i1, combState.mux4_i2, combState.mux4_i3];

  const selIdx = (s1 << 1) | s0;
  const outY = inputs[selIdx];

  // Wires
  setWireSignal('mux4_w_s1', s1 === 1);
  setWireSignal('mux4_w_s0', s0 === 1);
  setWireSignal('mux4_w_i0', inputs[0] === 1);
  setWireSignal('mux4_w_i1', inputs[1] === 1);
  setWireSignal('mux4_w_i2', inputs[2] === 1);
  setWireSignal('mux4_w_i3', inputs[3] === 1);
  setWireSignal('mux4_w_y', outY === 1);

  // SVG internal path visualizer (trapezoid left edge at x=160, right at x=280, y=110)
  const pathElem = document.getElementById('mux4_internal_path');
  if (pathElem) {
    const yTargets = [55, 90, 125, 160];
    const targetY = yTargets[selIdx];
    pathElem.setAttribute('d', `M 160 ${targetY} L 280 110`);
    pathElem.setAttribute('stroke', outY === 1 ? 'var(--accent-secondary)' : 'var(--accent-rose)');
    pathElem.setAttribute('stroke-width', '3');
  }

  // LED & badge
  setLedState('led_mux4_y', 'txt_mux4_y', outY === 1);
  const badge = document.getElementById('badgeMux4ActiveRoute');
  if (badge) badge.textContent = `Active: I${selIdx} (${outY})`;

  // Truth table update & highlight
  for (let i = 0; i < 4; i++) {
    const td = document.getElementById(`mux4_td_y${i}`);
    if (td) td.textContent = inputs[i];
    const row = document.getElementById(`mux4_row_${i}`);
    if (row) row.classList.toggle('active-row', i === selIdx);
  }
}

function updateMux2to1() {
  const s0 = combState.mux2_s0;
  const inputs = [combState.mux2_i0, combState.mux2_i1];

  const selIdx = s0;
  const outY = inputs[selIdx];

  // Wires
  setWireSignal('mux2_w_s0', s0 === 1);
  setWireSignal('mux2_w_i0', inputs[0] === 1);
  setWireSignal('mux2_w_i1', inputs[1] === 1);
  setWireSignal('mux2_w_y', outY === 1);

  // SVG internal path visualizer (trapezoid left edge at x=160, right at x=280, y=100)
  const pathElem = document.getElementById('mux2_internal_path');
  if (pathElem) {
    const yTargets = [70, 130];
    const targetY = yTargets[selIdx];
    pathElem.setAttribute('d', `M 160 ${targetY} L 280 100`);
    pathElem.setAttribute('stroke', outY === 1 ? 'var(--accent-secondary)' : 'var(--accent-rose)');
    pathElem.setAttribute('stroke-width', '3');
  }

  // LED & badge
  setLedState('led_mux2_y', 'txt_mux2_y', outY === 1);
  const badge = document.getElementById('badgeMux2ActiveRoute');
  if (badge) badge.textContent = `Active: I${selIdx} (${outY})`;

  // Truth table update & highlight (2 rows)
  for (let i = 0; i < 2; i++) {
    const td = document.getElementById(`mux2_td_y${i}`);
    if (td) td.textContent = inputs[i];
    const row = document.getElementById(`mux2_row_${i}`);
    if (row) row.classList.toggle('active-row', i === selIdx);
  }
}

// ----------------------------------------------------------------------------
// 2.5 Demultiplexer (1:4)
// ----------------------------------------------------------------------------

function updateDemultiplexer() {
  const din = combState.demux_din;
  const s1 = combState.demux_s1;
  const s0 = combState.demux_s0;
  const selIdx = (s1 << 1) | s0;

  const y = [0, 0, 0, 0];
  y[selIdx] = din;

  // Wires
  setWireSignal('demux_w_din', din === 1);
  setWireSignal('demux_w_s1', s1 === 1);
  setWireSignal('demux_w_s0', s0 === 1);
  for (let i = 0; i < 4; i++) {
    setWireSignal(`demux_w_y${i}`, y[i] === 1);
    setLedState(`led_demux_y${i}`, `txt_demux_y${i}`, y[i] === 1);
  }

  // Truth table highlight
  for (let i = 0; i < 4; i++) {
    const row = document.getElementById(`demux_row_${i}`);
    if (row) row.classList.toggle('active-row', i === selIdx && din === 1);
  }
}

// ----------------------------------------------------------------------------
// 2.6 & 2.7 Codec (Priority Encoder & Decoder)
// ----------------------------------------------------------------------------

function switchCodecSubTab(tab) {
  const encView = document.getElementById('codecEncoderView');
  const decView = document.getElementById('codecDecoderView');
  const tabs = document.querySelectorAll('#modEncoderDecoder .terminal-subtab');

  if (tab === 'encoder') {
    encView.style.display = 'grid';
    decView.style.display = 'none';
    tabs[0].classList.add('active');
    tabs[1].classList.remove('active');
    updatePriorityEncoder();
  } else {
    encView.style.display = 'none';
    decView.style.display = 'grid';
    tabs[0].classList.remove('active');
    tabs[1].classList.add('active');
    updateDecoder();
  }
}

function updatePriorityEncoder() {
  const d3 = combState.enc_d3;
  const d2 = combState.enc_d2;
  const d1 = combState.enc_d1;
  const d0 = combState.enc_d0;

  let y1 = 0, y0 = 0, v = 1;
  let activeRow = 'enc_row_none';

  if (d3 === 1) {
    y1 = 1; y0 = 1; activeRow = 'enc_row_3';
  } else if (d2 === 1) {
    y1 = 1; y0 = 0; activeRow = 'enc_row_2';
  } else if (d1 === 1) {
    y1 = 0; y0 = 1; activeRow = 'enc_row_1';
  } else if (d0 === 1) {
    y1 = 0; y0 = 0; activeRow = 'enc_row_0';
  } else {
    v = 0;
  }

  setLedState('led_enc_y1', 'txt_enc_y1', y1 === 1);
  setLedState('led_enc_y0', 'txt_enc_y0', y0 === 1);
  setLedState('led_enc_v', 'txt_enc_v', v === 1);

  // Table active row
  ['enc_row_none', 'enc_row_0', 'enc_row_1', 'enc_row_2', 'enc_row_3'].forEach(rId => {
    const row = document.getElementById(rId);
    if (row) row.classList.toggle('active-row', rId === activeRow);
  });
}

function updateDecoder() {
  const en = combState.dec_en;
  const a = combState.dec_a;
  const b = combState.dec_b;

  const y = [0, 0, 0, 0];
  let activeRow = 'dec_row_dis';

  if (en === 1) {
    const sel = (a << 1) | b;
    y[sel] = 1;
    activeRow = `dec_row_${sel}`;
  }

  for (let i = 0; i < 4; i++) {
    setLedState(`led_dec_y${i}`, `txt_dec_y${i}`, y[i] === 1);
  }

  ['dec_row_dis', 'dec_row_0', 'dec_row_1', 'dec_row_2', 'dec_row_3'].forEach(rId => {
    const row = document.getElementById(rId);
    if (row) row.classList.toggle('active-row', rId === activeRow);
  });
}

// ----------------------------------------------------------------------------
// 2.8 BCD Adder (with +6 Correction Logic)
// ----------------------------------------------------------------------------

function setBCDAdderPreset(a, b) {
  document.getElementById('bcdAddA').value = a;
  document.getElementById('bcdAddB').value = b;
  runBCDAdder();
}

function runBCDAdder() {
  const a = parseInt(document.getElementById('bcdAddA').value, 10) || 0;
  const b = parseInt(document.getElementById('bcdAddB').value, 10) || 0;

  const aBits = a.toString(2).padStart(4, '0');
  const bBits = b.toString(2).padStart(4, '0');

  document.getElementById('bcdAddABits').textContent = aBits;
  document.getElementById('bcdAddBBits').textContent = bBits;

  // Stage 1: Raw 4-bit addition
  const rawSum = a + b;
  const rawBits = rawSum.toString(2).padStart(5, '0'); // 5 bits for raw carry K

  // Correction check: Raw sum > 9 or carry K generated (sum >= 16)
  const isCorrectionNeeded = rawSum > 9;

  let tensDigit = 0;
  let unitsDigit = rawSum;
  let finalBitsUnits = '';

  if (isCorrectionNeeded) {
    tensDigit = 1;
    unitsDigit = (rawSum + 6) % 16;
    finalBitsUnits = unitsDigit.toString(2).padStart(4, '0');
    document.getElementById('bcdCorrectionBadge').textContent = `Correction Triggered: Raw Sum (${rawSum}) > 9 ⇒ Add 0110 (+6)`;
    document.getElementById('bcdCorrectionBadge').style.color = 'var(--accent-amber)';
  } else {
    tensDigit = 0;
    unitsDigit = rawSum;
    finalBitsUnits = unitsDigit.toString(2).padStart(4, '0');
    document.getElementById('bcdCorrectionBadge').textContent = `No Correction: Raw Sum (${rawSum}) ≤ 9`;
    document.getElementById('bcdCorrectionBadge').style.color = 'var(--accent-secondary)';
  }

  document.getElementById('bcdFinalTens').textContent = tensDigit;
  document.getElementById('bcdFinalTensBits').textContent = tensDigit.toString(2).padStart(4, '0');
  document.getElementById('bcdFinalUnits').textContent = unitsDigit;
  document.getElementById('bcdFinalUnitsBits').textContent = finalBitsUnits;

  // Console cascade breakdown
  const consoleElem = document.getElementById('bcdAdderConsole');
  consoleElem.innerHTML = `
    <div class="console-row"><span class="console-key">Stage 1: Raw Add</span><span class="console-val">${aBits}₂ (${a}) + ${bBits}₂ (${b}) = <b class="highlight">${rawBits}₂ (${rawSum})</b></span></div>
    <div class="console-row"><span class="console-key">Logic Check:</span><span class="console-val">Sum > 9: <b>${isCorrectionNeeded ? 'TRUE' : 'FALSE'}</b> (K + S3·S2 + S3·S1)</span></div>
    ${isCorrectionNeeded ? `
      <div class="console-row"><span class="console-key">Stage 2: +6 Correction</span><span class="console-val">${rawBits.slice(1)}₂ + 0110₂ = <b style="color:var(--accent-secondary);">${finalBitsUnits}₂ (${unitsDigit})</b></span></div>
      <div class="console-row"><span class="console-key">Carry Propagated:</span><span class="console-val carry">Cout = 1 ⇒ Tens BCD = 0001₂</span></div>
    ` : `
      <div class="console-row"><span class="console-key">Stage 2: Pass Through</span><span class="console-val" style="color:var(--accent-secondary);">Valid BCD maintained without adjustment</span></div>
    `}
    <div class="console-row"><span class="console-key">Final BCD Value:</span><span class="console-val highlight">${tensDigit}${unitsDigit} (${tensDigit.toString(2).padStart(4,'0')} ${finalBitsUnits} BCD)</span></div>
  `;
}

function syncBitToggle(key, val) {
  const sw = document.getElementById(`sw_${key}`);
  const valElem = document.getElementById(`val_${key}`);
  if (sw && valElem) {
    sw.classList.toggle('is-1', val === 1);
    sw.classList.toggle('is-0', val === 0);
    valElem.textContent = val.toString();
  }
}

// ============================================================================
// PART 3: TAB 3 — SEQUENTIAL DIGITAL CIRCUITS: FLIP-FLOPS & COUNTERS
// ============================================================================

// Current Flip-Flop State
let currentFFType = 'JK';
let ffState = {
  Q: 0,
  in1: 0, // J, S, D, or T
  in2: 0  // K or R
};

// Counter State
let counterType = 'up'; // up, down, updown, ripple
let counterVal = 0; // 0 to 7
let counterDir = 1; // 1 for UP, 0 for DOWN
let autoClockTimer = null;

function initTab3Modules() {
  switchFlipFlop('JK');
  initCounterModule();
}

// ----------------------------------------------------------------------------
// 3.1 Flip-Flop Engine (SR, JK, D, T)
// ----------------------------------------------------------------------------

function switchFlipFlop(type) {
  currentFFType = type;
  ffState.in1 = 0;
  ffState.in2 = 0;

  // Update tabs
  const tabs = document.querySelectorAll('#ffTabs .terminal-subtab');
  const typeMap = { 'JK': 0, 'SR': 1, 'D': 2, 'T': 3 };
  tabs.forEach((t, idx) => {
    t.classList.toggle('active', idx === typeMap[type]);
  });

  // Render inputs based on type
  renderFlipFlopInputs();
  updateFlipFlopDisplay();
}

function renderFlipFlopInputs() {
  const container = document.getElementById('ffInputToggles');
  const svgLbl1 = document.getElementById('svg_ff_lbl1');
  const svgLbl2 = document.getElementById('svg_ff_lbl2');
  const svgWireIn2 = document.getElementById('ff_w_in2');
  const svgName = document.getElementById('svg_ff_name');

  svgName.textContent = `${currentFFType} FLIP-FLOP`;

  if (currentFFType === 'JK') {
    svgLbl1.textContent = 'J';
    svgLbl2.textContent = 'K';
    svgWireIn2.style.display = 'block';
    container.innerHTML = `
      <div class="bit-toggle ${ffState.in1 === 1 ? 'is-1' : 'is-0'}" onclick="toggleFFInput(1)">
        <span class="bit-label">J (Set):</span><span class="bit-val">${ffState.in1}</span>
      </div>
      <div class="bit-toggle ${ffState.in2 === 1 ? 'is-1' : 'is-0'}" onclick="toggleFFInput(2)">
        <span class="bit-label">K (Reset):</span><span class="bit-val">${ffState.in2}</span>
      </div>
    `;
  } else if (currentFFType === 'SR') {
    svgLbl1.textContent = 'S';
    svgLbl2.textContent = 'R';
    svgWireIn2.style.display = 'block';
    container.innerHTML = `
      <div class="bit-toggle ${ffState.in1 === 1 ? 'is-1' : 'is-0'}" onclick="toggleFFInput(1)">
        <span class="bit-label">S (Set):</span><span class="bit-val">${ffState.in1}</span>
      </div>
      <div class="bit-toggle ${ffState.in2 === 1 ? 'is-1' : 'is-0'}" onclick="toggleFFInput(2)">
        <span class="bit-label">R (Reset):</span><span class="bit-val">${ffState.in2}</span>
      </div>
    `;
  } else if (currentFFType === 'D') {
    svgLbl1.textContent = 'D';
    svgLbl2.textContent = '';
    svgWireIn2.style.display = 'none';
    container.innerHTML = `
      <div class="bit-toggle ${ffState.in1 === 1 ? 'is-1' : 'is-0'}" onclick="toggleFFInput(1)">
        <span class="bit-label">D (Data):</span><span class="bit-val">${ffState.in1}</span>
      </div>
    `;
  } else if (currentFFType === 'T') {
    svgLbl1.textContent = 'T';
    svgLbl2.textContent = '';
    svgWireIn2.style.display = 'none';
    container.innerHTML = `
      <div class="bit-toggle ${ffState.in1 === 1 ? 'is-1' : 'is-0'}" onclick="toggleFFInput(1)">
        <span class="bit-label">T (Toggle):</span><span class="bit-val">${ffState.in1}</span>
      </div>
    `;
  }
}

function toggleFFInput(inputIndex) {
  if (inputIndex === 1) {
    ffState.in1 = ffState.in1 === 1 ? 0 : 1;
  } else {
    ffState.in2 = ffState.in2 === 1 ? 0 : 1;
  }
  renderFlipFlopInputs();
  updateFlipFlopDisplay();
}

function resetFlipFlop() {
  ffState.Q = 0;
  updateFlipFlopDisplay();
}

function pulseClock() {
  // Animate clock button
  const btn = document.getElementById('btnClockPulse');
  if (btn) {
    btn.style.transform = 'scale(0.96)';
    setTimeout(() => { btn.style.transform = 'scale(1)'; }, 100);
  }

  // Animate SVG Clock wire
  const clkWire = document.getElementById('ff_w_clk');
  if (clkWire) {
    clkWire.classList.add('signal-1');
    setTimeout(() => { clkWire.classList.remove('signal-1'); }, 220);
  }

  // Calculate Next State
  const q = ffState.Q;
  let qNext = q;

  if (currentFFType === 'JK') {
    const j = ffState.in1, k = ffState.in2;
    if (j === 0 && k === 0) qNext = q;
    else if (j === 0 && k === 1) qNext = 0;
    else if (j === 1 && k === 0) qNext = 1;
    else if (j === 1 && k === 1) qNext = 1 - q;
  } else if (currentFFType === 'SR') {
    const s = ffState.in1, r = ffState.in2;
    if (s === 0 && r === 0) qNext = q;
    else if (s === 0 && r === 1) qNext = 0;
    else if (s === 1 && r === 0) qNext = 1;
    else if (s === 1 && r === 1) {
      // Invalid race condition
      qNext = -1; // Flag for indeterminate
    }
  } else if (currentFFType === 'D') {
    qNext = ffState.in1;
  } else if (currentFFType === 'T') {
    qNext = ffState.in1 === 1 ? 1 - q : q;
  }

  if (qNext !== -1) {
    ffState.Q = qNext;
  }

  updateFlipFlopDisplay();
}

function updateFlipFlopDisplay() {
  const q = ffState.Q;
  const qBar = 1 - q;

  // Update LEDs
  setLedState('led_ff_q', 'txt_ff_q', q === 1);
  setLedState('led_ff_qbar', 'txt_ff_qbar', qBar === 1);

  // Wires in SVG
  setWireSignal('ff_w_in1', ffState.in1 === 1);
  setWireSignal('ff_w_in2', ffState.in2 === 1);
  setWireSignal('ff_w_q', q === 1);
  setWireSignal('ff_w_qbar', qBar === 1);

  // State badge
  const badge = document.getElementById('ffStateBadge');
  if (currentFFType === 'SR' && ffState.in1 === 1 && ffState.in2 === 1) {
    badge.textContent = 'State: RACE / INVALID (S=1, R=1)';
    badge.style.color = 'var(--accent-rose)';
    badge.style.borderColor = 'rgba(239, 68, 68, 0.4)';
  } else {
    badge.textContent = `State: ${q === 1 ? 'SET (Q=1)' : 'RESET (Q=0)'}`;
    badge.style.color = q === 1 ? 'var(--accent-secondary)' : 'var(--text-secondary)';
    badge.style.borderColor = 'var(--border-hairline)';
  }

  // Characteristic equation pill
  const pill = document.getElementById('ffCharEquationPill');
  if (currentFFType === 'JK') pill.textContent = "Q(next) = J·Q' + K'·Q";
  else if (currentFFType === 'SR') pill.textContent = "Q(next) = S + R'·Q (SR=0)";
  else if (currentFFType === 'D') pill.textContent = "Q(next) = D";
  else if (currentFFType === 'T') pill.textContent = "Q(next) = T ⊕ Q";

  // Synchronize 3 Tables (Truth, Characteristic, Excitation)
  renderFFTables();
}

function renderFFTables() {
  const q = ffState.Q;
  const in1 = ffState.in1;
  const in2 = ffState.in2;

  const truthElem = document.getElementById('ffTruthTable');
  const charElem = document.getElementById('ffCharTable');
  const excitElem = document.getElementById('ffExcitTable');

  if (currentFFType === 'JK') {
    // 1. Truth Table
    truthElem.innerHTML = `
      <thead><tr><th>J</th><th>K</th><th>Action</th></tr></thead>
      <tbody>
        <tr class="${in1===0 && in2===0 ? 'active-row' : ''}"><td>0</td><td>0</td><td>Hold (No Change)</td></tr>
        <tr class="${in1===0 && in2===1 ? 'active-row' : ''}"><td>0</td><td>1</td><td class="val-0">Reset (0)</td></tr>
        <tr class="${in1===1 && in2===0 ? 'active-row' : ''}"><td>1</td><td>0</td><td class="val-1">Set (1)</td></tr>
        <tr class="${in1===1 && in2===1 ? 'active-row' : ''}"><td>1</td><td>1</td><td class="val-amber">Toggle (Q̅)</td></tr>
      </tbody>
    `;

    // 2. Characteristic Table: Q(t), J, K -> Q(t+1)
    let charRows = '';
    for (let qt = 0; qt <= 1; qt++) {
      for (let j = 0; j <= 1; j++) {
        for (let k = 0; k <= 1; k++) {
          const qNext = (j === 0 && k === 0) ? qt : ((j === 0 && k === 1) ? 0 : ((j === 1 && k === 0) ? 1 : 1 - qt));
          const isActive = (qt === q && j === in1 && k === in2);
          charRows += `
            <tr class="${isActive ? 'active-row' : ''}">
              <td>${qt}</td><td>${j}</td><td>${k}</td><td class="${qNext===1?'val-1':'val-0'}">${qNext}</td>
            </tr>
          `;
        }
      }
    }
    charElem.innerHTML = `<thead><tr><th>Q(t)</th><th>J</th><th>K</th><th>Q(t+1)</th></tr></thead><tbody>${charRows}</tbody>`;

    // 3. Excitation Table: Q(t) -> Q(t+1) => J, K
    excitElem.innerHTML = `
      <thead><tr><th>Q(t)</th><th>Q(t+1)</th><th>J</th><th>K</th></tr></thead>
      <tbody>
        <tr class="${q===0 && in1===0 ? 'active-row' : ''}"><td>0</td><td>0</td><td>0</td><td>X</td></tr>
        <tr class="${q===0 && in1===1 ? 'active-row' : ''}"><td>0</td><td>1</td><td>1</td><td>X</td></tr>
        <tr class="${q===1 && in2===1 ? 'active-row' : ''}"><td>1</td><td>0</td><td>X</td><td>1</td></tr>
        <tr class="${q===1 && in2===0 ? 'active-row' : ''}"><td>1</td><td>1</td><td>X</td><td>0</td></tr>
      </tbody>
    `;

  } else if (currentFFType === 'SR') {
    // SR Truth Table
    truthElem.innerHTML = `
      <thead><tr><th>S</th><th>R</th><th>Action</th></tr></thead>
      <tbody>
        <tr class="${in1===0 && in2===0 ? 'active-row' : ''}"><td>0</td><td>0</td><td>Hold (No Change)</td></tr>
        <tr class="${in1===0 && in2===1 ? 'active-row' : ''}"><td>0</td><td>1</td><td class="val-0">Reset (0)</td></tr>
        <tr class="${in1===1 && in2===0 ? 'active-row' : ''}"><td>1</td><td>0</td><td class="val-1">Set (1)</td></tr>
        <tr class="${in1===1 && in2===1 ? 'active-row' : ''}"><td>1</td><td>1</td><td class="val-0" style="color:var(--accent-rose)!important;">Invalid</td></tr>
      </tbody>
    `;

    // SR Characteristic Table
    let charRows = '';
    for (let qt = 0; qt <= 1; qt++) {
      for (let s = 0; s <= 1; s++) {
        for (let r = 0; r <= 1; r++) {
          const qNext = (s === 0 && r === 0) ? qt : ((s === 0 && r === 1) ? 0 : ((s === 1 && r === 0) ? 1 : 'X'));
          const isActive = (qt === q && s === in1 && r === in2);
          charRows += `
            <tr class="${isActive ? 'active-row' : ''}">
              <td>${qt}</td><td>${s}</td><td>${r}</td><td>${qNext}</td>
            </tr>
          `;
        }
      }
    }
    charElem.innerHTML = `<thead><tr><th>Q(t)</th><th>S</th><th>R</th><th>Q(t+1)</th></tr></thead><tbody>${charRows}</tbody>`;

    // SR Excitation Table
    excitElem.innerHTML = `
      <thead><tr><th>Q(t)</th><th>Q(t+1)</th><th>S</th><th>R</th></tr></thead>
      <tbody>
        <tr class="${q===0 ? 'active-row' : ''}"><td>0</td><td>0</td><td>0</td><td>X</td></tr>
        <tr><td>0</td><td>1</td><td>1</td><td>0</td></tr>
        <tr><td>1</td><td>0</td><td>0</td><td>1</td></tr>
        <tr class="${q===1 ? 'active-row' : ''}"><td>1</td><td>1</td><td>X</td><td>0</td></tr>
      </tbody>
    `;

  } else if (currentFFType === 'D') {
    // D Flip-Flop
    truthElem.innerHTML = `
      <thead><tr><th>D</th><th>CLK</th><th>Q(next)</th></tr></thead>
      <tbody>
        <tr class="${in1===0 ? 'active-row' : ''}"><td>0</td><td>↑</td><td class="val-0">0</td></tr>
        <tr class="${in1===1 ? 'active-row' : ''}"><td>1</td><td>↑</td><td class="val-1">1</td></tr>
      </tbody>
    `;

    charElem.innerHTML = `
      <thead><tr><th>Q(t)</th><th>D</th><th>Q(t+1)</th></tr></thead>
      <tbody>
        <tr class="${q===0 && in1===0 ? 'active-row' : ''}"><td>0</td><td>0</td><td class="val-0">0</td></tr>
        <tr class="${q===0 && in1===1 ? 'active-row' : ''}"><td>0</td><td>1</td><td class="val-1">1</td></tr>
        <tr class="${q===1 && in1===0 ? 'active-row' : ''}"><td>1</td><td>0</td><td class="val-0">0</td></tr>
        <tr class="${q===1 && in1===1 ? 'active-row' : ''}"><td>1</td><td>1</td><td class="val-1">1</td></tr>
      </tbody>
    `;

    excitElem.innerHTML = `
      <thead><tr><th>Q(t)</th><th>Q(t+1)</th><th>Required D</th></tr></thead>
      <tbody>
        <tr class="${q===0 && in1===0 ? 'active-row' : ''}"><td>0</td><td>0</td><td>0</td></tr>
        <tr class="${q===0 && in1===1 ? 'active-row' : ''}"><td>0</td><td>1</td><td>1</td></tr>
        <tr class="${q===1 && in1===0 ? 'active-row' : ''}"><td>1</td><td>0</td><td>0</td></tr>
        <tr class="${q===1 && in1===1 ? 'active-row' : ''}"><td>1</td><td>1</td><td>1</td></tr>
      </tbody>
    `;

  } else if (currentFFType === 'T') {
    // T Flip-Flop
    truthElem.innerHTML = `
      <thead><tr><th>T</th><th>CLK</th><th>Action</th></tr></thead>
      <tbody>
        <tr class="${in1===0 ? 'active-row' : ''}"><td>0</td><td>↑</td><td>No Change (Hold)</td></tr>
        <tr class="${in1===1 ? 'active-row' : ''}"><td>1</td><td>↑</td><td class="val-amber">Toggle (Q̅)</td></tr>
      </tbody>
    `;

    charElem.innerHTML = `
      <thead><tr><th>Q(t)</th><th>T</th><th>Q(t+1)</th></tr></thead>
      <tbody>
        <tr class="${q===0 && in1===0 ? 'active-row' : ''}"><td>0</td><td>0</td><td class="val-0">0</td></tr>
        <tr class="${q===0 && in1===1 ? 'active-row' : ''}"><td>0</td><td>1</td><td class="val-1">1</td></tr>
        <tr class="${q===1 && in1===0 ? 'active-row' : ''}"><td>1</td><td>0</td><td class="val-1">1</td></tr>
        <tr class="${q===1 && in1===1 ? 'active-row' : ''}"><td>1</td><td>1</td><td class="val-0">0</td></tr>
      </tbody>
    `;

    excitElem.innerHTML = `
      <thead><tr><th>Q(t)</th><th>Q(t+1)</th><th>Required T</th></tr></thead>
      <tbody>
        <tr class="${q===0 && in1===0 ? 'active-row' : ''}"><td>0</td><td>0</td><td>0</td></tr>
        <tr class="${q===0 && in1===1 ? 'active-row' : ''}"><td>0</td><td>1</td><td>1</td></tr>
        <tr class="${q===1 && in1===0 ? 'active-row' : ''}"><td>1</td><td>0</td><td>1</td></tr>
        <tr class="${q===1 && in1===1 ? 'active-row' : ''}"><td>1</td><td>1</td><td>0</td></tr>
      </tbody>
    `;
  }
}

// ----------------------------------------------------------------------------
// 3.2 3-Bit Counters (Up, Down, Up/Down, Ripple)
// ----------------------------------------------------------------------------

function initCounterModule() {
  switchCounterType('up');
}

function switchCounterType(type) {
  counterType = type;
  const tabs = document.querySelectorAll('#counterTabs .terminal-subtab');
  const typeMap = { 'up': 0, 'down': 1, 'updown': 2, 'ripple': 3 };
  tabs.forEach((t, idx) => {
    t.classList.toggle('active', idx === typeMap[type]);
  });

  const updownCtrl = document.getElementById('updownControlGroup');
  const typeLabel = document.getElementById('counterTypeLabel');
  const caption = document.getElementById('counterDiagramCaption');

  // Toggle dedicated SVG diagrams
  const svgUp = document.getElementById('svg_counter_up');
  const svgDown = document.getElementById('svg_counter_down');
  const svgUpDown = document.getElementById('svg_counter_updown');
  const svgRipple = document.getElementById('svg_counter_ripple');

  if (svgUp) svgUp.style.display = type === 'up' ? 'block' : 'none';
  if (svgDown) svgDown.style.display = type === 'down' ? 'block' : 'none';
  if (svgUpDown) svgUpDown.style.display = type === 'updown' ? 'block' : 'none';
  if (svgRipple) svgRipple.style.display = type === 'ripple' ? 'block' : 'none';

  if (type === 'updown') {
    if (updownCtrl) updownCtrl.style.display = 'flex';
    if (typeLabel) typeLabel.textContent = `Modulo-8 Up/Down Progression (Current: ${counterDir === 1 ? 'UP' : 'DOWN'})`;
    if (caption) caption.textContent = 'Synchronous Up/Down Counter — common clock bus with direction mode M steering counting progression.';
  } else if (type === 'down') {
    if (updownCtrl) updownCtrl.style.display = 'none';
    if (typeLabel) typeLabel.textContent = 'Modulo-8 Synchronous Down Progression (111 → 000)';
    if (caption) caption.textContent = 'Synchronous Down Counter — common clock bus with inverted outputs (Q̅) steering decrement sequence.';
  } else if (type === 'ripple') {
    if (updownCtrl) updownCtrl.style.display = 'none';
    if (typeLabel) typeLabel.textContent = 'Modulo-8 Asynchronous (Ripple) Counter (T-FF Cascade)';
    if (caption) caption.textContent = 'Asynchronous (Ripple) Counter — clock pulses enter only FF0; subsequent flip-flops are clocked by preceding stage outputs.';
  } else {
    if (updownCtrl) updownCtrl.style.display = 'none';
    if (typeLabel) typeLabel.textContent = 'Modulo-8 Synchronous Up Progression (000 → 111)';
    if (caption) caption.textContent = 'Synchronous Up Counter — all flip-flops share one common clock bus; all stages transition simultaneously.';
  }

  counterVal = 0;
  updateCounterDisplay();
}

function toggleCounterDirection() {
  counterDir = counterDir === 1 ? 0 : 1;
  const sw = document.getElementById('sw_cnt_dir');
  const val = document.getElementById('val_cnt_dir');
  if (counterDir === 1) {
    if (sw) { sw.classList.remove('is-0'); sw.classList.add('is-1'); }
    if (val) val.textContent = 'UP (1)';
  } else {
    if (sw) { sw.classList.remove('is-1'); sw.classList.add('is-0'); }
    if (val) val.textContent = 'DOWN (0)';
  }
  const typeLabel = document.getElementById('counterTypeLabel');
  if (typeLabel) typeLabel.textContent = `Modulo-8 Up/Down Progression (Current: ${counterDir === 1 ? 'UP' : 'DOWN'})`;
  updateCounterDisplay();
}

function resetCounter() {
  counterVal = 0;
  updateCounterDisplay();
}

function clockStepCounter() {
  // Animate clock button
  const btn = document.getElementById('btnClockPulseCounter');
  if (btn) {
    btn.style.transform = 'scale(0.96)';
    setTimeout(() => { btn.style.transform = 'scale(1)'; }, 100);
  }

  // Momentarily pulse clock wires in the active diagram
  const pulseWires = (ids) => {
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.classList.add('signal-1');
        setTimeout(() => el.classList.remove('signal-1'), 200);
      }
    });
  };

  if (counterType === 'up') {
    pulseWires(['sync_up_clk_bus', 'sync_up_clk_branch0', 'sync_up_clk_branch1', 'sync_up_clk_branch2']);
  } else if (counterType === 'down') {
    pulseWires(['sync_down_clk_bus', 'sync_down_clk_branch0', 'sync_down_clk_branch1', 'sync_down_clk_branch2']);
  } else if (counterType === 'updown') {
    pulseWires(['sync_updown_clk_bus', 'sync_updown_clk_branch0', 'sync_updown_clk_branch1', 'sync_updown_clk_branch2']);
  } else if (counterType === 'ripple') {
    pulseWires(['ripple_clk_in']);
  }

  // Advance counter state
  if (counterType === 'up' || counterType === 'ripple') {
    counterVal = (counterVal + 1) % 8;
  } else if (counterType === 'down') {
    counterVal = (counterVal - 1 + 8) % 8;
  } else if (counterType === 'updown') {
    counterVal = counterDir === 1 ? (counterVal + 1) % 8 : (counterVal - 1 + 8) % 8;
  }

  updateCounterDisplay();
}

function toggleAutoClock() {
  const btn = document.getElementById('btnAutoClock');
  if (autoClockTimer) {
    clearInterval(autoClockTimer);
    autoClockTimer = null;
    if (btn) {
      btn.textContent = 'START OSCILLATOR';
      btn.classList.remove('btn-primary');
      btn.classList.add('btn-ghost');
    }
  } else {
    const speedInput = document.getElementById('autoClockSpeed');
    const speed = speedInput ? parseInt(speedInput.value, 10) : 900;
    autoClockTimer = setInterval(clockStepCounter, speed);
    if (btn) {
      btn.textContent = 'STOP OSCILLATOR';
      btn.classList.remove('btn-ghost');
      btn.classList.add('btn-primary');
    }
  }
}

function updateClockSpeed() {
  const speedInput = document.getElementById('autoClockSpeed');
  const speed = speedInput ? parseInt(speedInput.value, 10) : 900;
  const freq = (1000 / speed).toFixed(1);
  const freqElem = document.getElementById('txtClockFreq');
  if (freqElem) freqElem.textContent = `${freq} Hz`;

  if (autoClockTimer) {
    clearInterval(autoClockTimer);
    autoClockTimer = setInterval(clockStepCounter, speed);
  }
}

function updateCounterDisplay() {
  // Extract 3 bits: Q2 (MSB), Q1, Q0 (LSB)
  const q2 = (counterVal >> 2) & 1;
  const q1 = (counterVal >> 1) & 1;
  const q0 = counterVal & 1;
  const q2bar = 1 - q2;
  const q1bar = 1 - q1;
  const q0bar = 1 - q0;

  // Update LEDs
  setLedState('led_cnt_q2', 'txt_cnt_q2', q2 === 1);
  setLedState('led_cnt_q1', 'txt_cnt_q1', q1 === 1);
  setLedState('led_cnt_q0', 'txt_cnt_q0', q0 === 1);

  // Update readout pills
  const binDisplay = document.getElementById('counterBinDisplay');
  if (binDisplay) binDisplay.textContent = `Binary: ${q2}${q1}${q0}`;
  const decDisplay = document.getElementById('counterDecDisplay');
  if (decDisplay) decDisplay.textContent = `Decimal: ${counterVal}`;

  // State sequence strip active node
  for (let i = 0; i < 8; i++) {
    const node = document.getElementById(`st_${i}`);
    if (node) node.classList.toggle('active-state', i === counterVal);
  }

  // Update wires in active diagram
  if (counterType === 'up') {
    setWireSignal('sync_up_w_q0', q0 === 1);
    setWireSignal('sync_up_w_q1', q1 === 1);
    setWireSignal('sync_up_w_q2', q2 === 1);
    setWireSignal('sync_up_w_q0_to_t1', q0 === 1);
    setWireSignal('sync_up_w_and_in0', q0 === 1);
    setWireSignal('sync_up_w_and_in1', q1 === 1);
    setWireSignal('sync_up_w_and_out', (q0 & q1) === 1);
  } else if (counterType === 'down') {
    setWireSignal('sync_down_w_q0', q0 === 1);
    setWireSignal('sync_down_w_q1', q1 === 1);
    setWireSignal('sync_down_w_q2', q2 === 1);
    setWireSignal('sync_down_w_q0bar_to_t1', q0bar === 1);
    setWireSignal('sync_down_w_and_in0', q0bar === 1);
    setWireSignal('sync_down_w_and_in1', q1bar === 1);
    setWireSignal('sync_down_w_and_out', (q0bar & q1bar) === 1);
  } else if (counterType === 'updown') {
    setWireSignal('sync_updown_w_q0', q0 === 1);
    setWireSignal('sync_updown_w_q1', q1 === 1);
    setWireSignal('sync_updown_w_q2', q2 === 1);
    setWireSignal('sync_updown_w_mode', counterDir === 1, true);
  } else if (counterType === 'ripple') {
    setWireSignal('ripple_w_q0', q0 === 1);
    setWireSignal('ripple_w_q1', q1 === 1);
    setWireSignal('ripple_w_q2', q2 === 1);
    setWireSignal('ripple_w_q0_clk1', q0 === 1);
    setWireSignal('ripple_w_q1_clk2', q1 === 1);
  }

  renderCounterTable();
}

function renderCounterTable() {
  const tbody = document.getElementById('counterTableBody');
  if (!tbody) return;
  let html = '';

  for (let pres = 0; pres < 8; pres++) {
    let next;
    if (counterType === 'down') {
      next = (pres - 1 + 8) % 8;
    } else if (counterType === 'updown') {
      next = counterDir === 1 ? (pres + 1) % 8 : (pres - 1 + 8) % 8;
    } else {
      next = (pres + 1) % 8;
    }

    const pq2 = (pres >> 2) & 1;
    const pq1 = (pres >> 1) & 1;
    const pq0 = pres & 1;
    const isActive = pres === counterVal;

    html += `
      <tr class="${isActive ? 'active-row' : ''}">
        <td>State ${pres} (${pres.toString(2).padStart(3, '0')}₂)</td>
        <td class="${pq2 === 1 ? 'val-1' : 'val-0'}">${pq2}</td>
        <td class="${pq1 === 1 ? 'val-1' : 'val-0'}">${pq1}</td>
        <td class="${pq0 === 1 ? 'val-1' : 'val-0'}">${pq0}</td>
        <td>State ${next} (${next.toString(2).padStart(3, '0')}₂)</td>
      </tr>
    `;
  }

  tbody.innerHTML = html;
}

// Window resize listener to keep K-Map overlays pixel-perfect
window.addEventListener('resize', () => {
  const tab1 = document.getElementById('tab1');
  if (tab1 && tab1.classList.contains('active')) {
    renderKMapGrid();
  }
});
