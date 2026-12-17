# ⚡ LogiCir Lab

**An interactive web simulator for Digital Electronics & Microprocessors (DEAM).**

Change an input and the calculation, circuit diagram, truth table and output all update live:
**Input → Circuit → Table → Output.**

🔗 **Live Demo:** https://sarthakavhad14.github.io/LogiCir-Lab/

---

## 🎯 Why we built it

Students usually learn digital electronics from static notes and hand-drawn diagrams, so they never see how changing an input changes the output. Conversions, circuits and processor topics also sit in separate tools. LogiCir Lab puts the whole syllabus in one interactive website and shows **every step**, not just the final answer.

---

## ✨ Features

### ✅ Module 1: Number Systems & Boolean Logic
- Number system converter (Binary, Decimal, Octal, Hex) with step-by-step working
- BCD, Excess-3 and Gray code converters
- SOP / POS expression generator from an interactive truth table
- **K-map solver** with automatic grouping, highlighted groups and simplified expression

### ✅ Module 2: Combinational Circuits
- Half & Full Adder, Half & Full Subtractor with live SVG circuits
- 2:1 and 4:1 Multiplexer, Demultiplexer
- Priority Encoder and Decoder
- BCD Adder

### ✅ Module 3: Sequential Circuits & Counters
- SR, JK, D and T flip-flops with clock pulses
- Truth tables and excitation tables
- Up / Down / Ripple counters with an auto-clock and adjustable speed

🟢 Green = logic 1, 🔴 Red = logic 0, in every module.

### 🚧 Coming soon (Modules 4–6)
- **8086 Microprocessor:** physical address calculator (Segment × 10H + Offset), 1 MB memory map
- **Pentium Architecture:** 5-stage pipeline visualizer (IF, ID, EX, MEM, WB)
- **Interrupts & PIT:** ISR execution flow and IVT address calculator

---

## 🛠️ Tech Stack

| Tech | Used for |
|---|---|
| HTML5 | Page layout for all modules |
| CSS3 | Dark theme and reusable components |
| JavaScript (Vanilla) | All calculations, simulation logic and live updates |
| SVG | Circuit diagrams with wires that change colour |

**No framework, no backend, no dependencies.**

---

## 🚀 Run it locally

```bash
git clone https://github.com/Sarthakavhad14/LogiCir-Lab.git
cd LogiCir-Lab
```
Then just open `index.html` in any browser.

---

## 📸 Screenshots

_Add screenshots here_

<!-- ![K-map solver](screenshots/kmap.png) -->

---

## 👥 Team (Group 4)

DEAM (ML2304) Course Project, Vishwakarma Institute of Technology, Pune

- **Sarthak N. Avhad**: _your role_
- Mahi R. Salode
- Gitanjali J. Salunke
- Sanskar P. Hedau

---

## 📚 References

- M. Morris Mano, *Digital Design*, Pearson
- A. Anand Kumar, *Fundamentals of Digital Circuits*, PHI
- Douglas V. Hall, *Microprocessors & Interfacing*, McGraw Hill
- Barry B. Brey, *The Intel Microprocessors*, Pearson
- MDN Web Docs: HTML, CSS, JavaScript, SVG
