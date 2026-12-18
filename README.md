⚡ LogiCir Lab

An interactive web lab for Digital Electronics & Microprocessors (DEAM).

Change an input and the circuit diagram, truth table and output all update live: Input → Circuit → Table → Output.

🔗 Live Demo: https://sarthakavhad14.github.io/LogiCir-Lab/

🎯 Why we built it

Digital electronics is usually learned from static notes and hand-drawn diagrams, so students rarely see how a change in input affects the output. Conversions, circuits and microprocessor topics also sit in separate tools. LogiCir Lab puts the full DEAM syllabus in one interface and shows every step, not only the final answer.

✨ Modules
01 · Number Systems & Boolean Logic
Base conversions with step-by-step division
BCD nibbles, Excess-3 and Gray code converters
Canonical SOP / POS truth tables
2 / 3 / 4-variable K-map solver with grouping and the simplified expression
02 · Combinational Digital Circuits
Half & full adders, half & full subtractors with live circuit diagrams
2:1 and 4:1 multiplexers, 1:4 demultiplexer
Priority encoder and 2:4 decoder
BCD adder with +6 correction
03 · Sequential Circuits & Counters
SR, JK, D and T flip-flops with four synchronized tables (truth, characteristic, excitation, equation)
3-bit up, down, up/down and ripple (asynchronous) counters
Clock pulse control and an auto-clock oscillator
04 · 8086 Microprocessor
20-bit physical address generator (Segment × 10H + Offset) with shift-add calculation
Nibble-level binary breakdown
1 MB memory-space visualizer with a 64 KB segment window
05 · Pentium Architecture
5-stage instruction pipeline visualizer: IF → ID → EX → MEM → WB
Step-by-step and auto-clock modes
Dynamic timing matrix and pipelined speedup analysis
06 · Interrupts & PIT
Interrupt Vector Table (IVT) address calculation: IVT address = Interrupt No. × 4
9-stage ISR execution flow simulator with animated stack push / pop
IF and TF flag indicators

🟢 Green = logic 1 · 🔴 Red = logic 0 · 🟣 Violet = interface accent, in every module.

🛠️ Tech Stack
Tech	Used for
HTML5	Page structure and the six module tabs
CSS3	Dark theme, reusable components, responsive layout
JavaScript (vanilla)	All calculations, simulation and live updates
SVG	Circuit diagrams, wires that change colour, memory maps

No framework, no backend, no build step. Only the Google Fonts (Inter, JetBrains Mono) need internet.

🚀 Run it locally
bash
git clone https://github.com/Sarthakavhad14/LogiCir-Lab.git
cd LogiCir-Lab

Then open index.html in Chrome, Edge or Firefox.

📁 Project Structure
LogiCir-Lab/
├── index.html    # All six module tabs and their layouts
├── script.js     # Logic for all six modules
├── style.css     # Dark theme and component styles
└── README.md


👥 Team (Group 4)

DEAM (ML2304) course project, Vishwakarma Institute of Technology, Pune

Sarthak N. Avhad:
Mahi R. Salode
Gitanjali J. Salunke
Sanskar P. Hedau
📚 References
M. Morris Mano, Digital Design, Pearson
A. Anand Kumar, Fundamentals of Digital Circuits, PHI
Douglas V. Hall, Microprocessors & Interfacing, McGraw Hill
Barry B. Brey, The Intel Microprocessors, Pearson
MDN Web Docs: HTML, CSS, JavaScript, SVG
