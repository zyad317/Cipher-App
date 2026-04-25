// CryptoVault - Cipher Interactive Tool
// Handles encoding/decoding, API calls, and UI interactions

(function() {
    'use strict';

    const algoId = window.ALGO_ID;
    const algoColor = window.ALGO_COLOR || '#00d2d3';

    // DOM Elements
    const inputText = document.getElementById('input-text');
    const outputText = document.getElementById('output-text');
    const keyInput = document.getElementById('key-input');
    const modeBtns = document.querySelectorAll('.mode-btn');
    const clearBtn = document.getElementById('clear-btn');
    const swapBtn = document.getElementById('swap-btn');
    const copyBtn = document.getElementById('copy-btn');
    const inputLabel = document.getElementById('input-label');
    const outputLabel = document.getElementById('output-label');
    const inputStats = document.getElementById('input-stats');
    const outputStats = document.getElementById('output-stats');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    let currentMode = 'encode';
    let typingTimer;
    const doneTypingInterval = 300;

    // ========== MODE SWITCHING ==========
    function setMode(mode) {
        currentMode = mode;
        modeBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === mode);
        });

        if (mode === 'encode') {
            inputLabel.textContent = 'Plaintext';
            outputLabel.textContent = 'Ciphertext';
        } else {
            inputLabel.textContent = 'Ciphertext';
            outputLabel.textContent = 'Plaintext';
        }

        // Trigger conversion
        if (inputText.value.trim()) {
            convert();
        }
    }

    modeBtns.forEach(btn => {
        btn.addEventListener('click', () => setMode(btn.dataset.mode));
    });

    // ========== CONVERSION ==========
    async function convert() {
        const text = inputText.value;
        const key = keyInput ? keyInput.value : '';

        if (!text.trim()) {
            outputText.value = '';
            updateStats();
            return;
        }

        // Show loading state
        outputText.style.opacity = '0.5';

        try {
            const response = await fetch('/api/cipher', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    algorithm: algoId,
                    mode: currentMode,
                    text: text,
                    key: key
                })
            });

            const data = await response.json();

            if (data.error) {
                outputText.value = 'Error: ' + data.error;
            } else {
                outputText.value = data.result;
            }
        } catch (err) {
            outputText.value = 'Error: ' + err.message;
        }

        outputText.style.opacity = '1';
        updateStats();
    }

    function doneTyping() {
        convert();
    }

    // ========== EVENT LISTENERS ==========
    if (inputText) {
        inputText.addEventListener('input', () => {
            updateStats();
            clearTimeout(typingTimer);
            typingTimer = setTimeout(doneTyping, doneTypingInterval);
        });
    }

    if (keyInput) {
        keyInput.addEventListener('input', () => {
            clearTimeout(typingTimer);
            typingTimer = setTimeout(doneTyping, doneTypingInterval);
        });
    }

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            inputText.value = '';
            outputText.value = '';
            updateStats();
            inputText.focus();
        });
    }

    if (swapBtn) {
        swapBtn.addEventListener('click', () => {
            const newMode = currentMode === 'encode' ? 'decode' : 'encode';
            setMode(newMode);

            // Swap text
            const temp = inputText.value;
            inputText.value = outputText.value;
            outputText.value = temp;
            updateStats();
        });
    }

    if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
            if (!outputText.value) return;

            try {
                await navigator.clipboard.writeText(outputText.value);
                copyBtn.classList.add('copied');
                copyBtn.innerHTML = `
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M20 6L9 17l-5-5"/>
                    </svg>
                    Copied!
                `;
                setTimeout(() => {
                    copyBtn.classList.remove('copied');
                    copyBtn.innerHTML = `
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                            <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
                        </svg>
                        Copy
                    `;
                }, 2000);
            } catch (err) {
                console.error('Copy failed:', err);
            }
        });
    }

    // ========== STATS ==========
    function updateStats() {
        if (inputStats) {
            inputStats.textContent = `${inputText.value.length} characters`;
        }
        if (outputStats) {
            outputStats.textContent = `${outputText.value.length} characters`;
        }
    }

    // ========== TABS ==========
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            tabContents.forEach(c => c.classList.remove('active'));
            document.getElementById('tab-' + tab).classList.add('active');
        });
    });

    // ========== EXAMPLE PREVIEW ==========
    async function loadExample() {
        const exampleOutput = document.getElementById('example-output');
        if (!exampleOutput) return;

        try {
            const response = await fetch('/api/cipher', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    algorithm: algoId,
                    mode: 'encode',
                    text: 'HELLO WORLD',
                    key: keyInput ? keyInput.value : ''
                })
            });

            const data = await response.json();
            if (data.result && !data.error) {
                exampleOutput.textContent = data.result;
            }
        } catch (err) {
            console.error('Example load failed:', err);
        }
    }

    // ========== ANIMATE OUTPUT ON LOAD ==========
    function animateOutput() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        const final = outputText.value;
        let iteration = 0;

        if (!final) return;

        const interval = setInterval(() => {
            outputText.value = final.split('').map((char, index) => {
                if (index < iteration) return final[index];
                return chars[Math.floor(Math.random() * chars.length)];
            }).join('');

            iteration += 1;
            if (iteration > final.length) {
                clearInterval(interval);
                outputText.value = final;
            }
        }, 20);
    }

    // Wrap convert to include animation
    const originalConvert = convert;
    window._convert = convert;

    // ========== INITIALIZE ==========
    document.addEventListener('DOMContentLoaded', () => {
        updateStats();
        loadExample();

        // Animate process steps
        document.querySelectorAll('.step').forEach((step, i) => {
            step.style.opacity = '0';
            step.style.transform = 'translateX(-20px)';
            setTimeout(() => {
                step.style.transition = 'all 0.5s ease';
                step.style.opacity = '1';
                step.style.transform = 'translateX(0)';
            }, 200 + i * 150);
        });
    });
})();
