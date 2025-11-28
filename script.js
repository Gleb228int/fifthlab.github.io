document.addEventListener("DOMContentLoaded", () => {
    initApp();
});

function initApp() {
    initCookieLogic();
    initItalicLogic();
    initDynamicCSS(); 
    setupCSSEvents();
}

function swapXY() {
    const x = document.getElementById('block-x');
    const y = document.getElementById('block-y');

    if (x && y) {
        const tempContent = x.innerHTML;
        x.innerHTML = y.innerHTML;
        y.innerHTML = tempContent;
    } else {
        console.error("Block X or Y not found.");
    }
}

function calculateArea() {
    const widthInput = document.getElementById('rect-width');
    const heightInput = document.getElementById('rect-height');
    const block5 = document.getElementById('block-5');

    if (!widthInput || !heightInput) return;

    const w = parseFloat(widthInput.value);
    const h = parseFloat(heightInput.value);

    if (isNaN(w) || isNaN(h)) {
        alert("Please enter valid numbers for width and height.");
        return;
    }

    const area = (w * h).toFixed(2);
    
    const resultElement = document.createElement('div');
    resultElement.className = 'calc-result';
    resultElement.style.marginTop = "10px";
    resultElement.style.fontWeight = "bold";
    resultElement.style.borderTop = "1px solid #333";
    resultElement.style.paddingTop = "5px";
    resultElement.innerText = `Rectangle Area: ${area}`;

    block5.appendChild(resultElement);
}

const COOKIE_NAME = "minCountResult";

function initCookieLogic() {
    const existingCookie = getCookie(COOKIE_NAME);
    const formContainer = document.getElementById('numbers-form-container');

    if (existingCookie) {
        let data;
        try {
            data = JSON.parse(existingCookie);
        } catch (e) {
            deleteCookie(COOKIE_NAME);
            return;
        }

        const keepData = confirm(`Saved data found:\nMinimum: ${data.min}\nCount: ${data.count}\n\nPress OK to keep data (form will be hidden).\nPress Cancel to delete data and show form.`);

        if (keepData) {
            if (formContainer) formContainer.style.display = 'none';
            alert("Cookies are present. Please reload the page if needed.");
        } else {
            deleteCookie(COOKIE_NAME);
            location.reload();
        }
    }
}

function processMinNumbers() {
    const inputs = document.querySelectorAll('.num-input');
    let numbers = [];

    for (let input of inputs) {
        if (input.value.trim() === "") {
            alert("Please fill in all 10 numbers.");
            return;
        }
        numbers.push(parseFloat(input.value));
    }

    const minVal = Math.min(...numbers);
    const count = numbers.filter(n => n === minVal).length;

    alert(`Minimum value is ${minVal} and occurs ${count} times`);

    const resultObj = { min: minVal, count: count };
    setCookie(COOKIE_NAME, JSON.stringify(resultObj), 1);
}

function setCookie(name, value, days) {
    let expires = "";
    if (days) {
        const date = new Date();
        date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
        expires = "; expires=" + date.toUTCString();
    }
    document.cookie = name + "=" + (value || "") + expires + "; path=/";
}

function getCookie(name) {
    const nameEQ = name + "=";
    const ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) === ' ') c = c.substring(1, c.length);
        if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
}

function deleteCookie(name) {
    document.cookie = name + '=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
}

function initItalicLogic() {
    const checkbox = document.getElementById('italic-check');
    const block3 = document.getElementById('block-3');

    const savedCheck = localStorage.getItem('italicEnabled');
    if (savedCheck === 'true') {
        checkbox.checked = true;
    }

    const savedItalicState = localStorage.getItem('italicState');
    if (savedItalicState === 'italic' && block3) {
        block3.style.fontStyle = 'italic';
    } else if (block3) {
        block3.style.fontStyle = 'normal';
    }

    checkbox.addEventListener('change', () => {
        localStorage.setItem('italicEnabled', checkbox.checked);
    });

    document.addEventListener('keydown', (e) => {
        const target = e.target;
        const isTextInput = (target.tagName === 'INPUT' && (target.type === 'text' || target.type === 'number')) || target.tagName === 'TEXTAREA';
        
        if (isTextInput) return; 

        if (checkbox.checked && block3) {
            if (block3.style.fontStyle === 'italic') {
                block3.style.fontStyle = 'normal';
                localStorage.setItem('italicState', 'normal');
            } else {
                block3.style.fontStyle = 'italic';
                localStorage.setItem('italicState', 'italic');
            }
        }
    });
}

function initDynamicCSS() {
    applySavedRules();
}

function setupCSSEvents() {
    const blockX = document.getElementById('block-x');
    const blockY = document.getElementById('block-y');
    
    const checkContentAndShowEditor = (e) => {
        const target = e.currentTarget;
        
        if (target.innerText.trim().includes('YBOX')) {
             showCSSEditor();
        }
    };
    
    if (blockX) {
        blockX.addEventListener('dblclick', checkContentAndShowEditor);
    }
    if (blockY) {
        blockY.addEventListener('dblclick', checkContentAndShowEditor);
    }
    
    setupMobileEvents();
}


function showCSSEditor() {
    const editor = document.getElementById('css-editor-container');
    if (editor) {
        editor.style.display = 'block';
        editor.scrollIntoView({ behavior: 'smooth' });
    }
}

function saveCSSRule() {
    const selector = document.getElementById('css-selector').value;
    const property = document.getElementById('css-property').value;
    const value = document.getElementById('css-value').value;

    if (!selector || !property || !value) {
        alert("Please fill all fields");
        return;
    }

    const newRule = {
        id: Date.now(),
        selector: selector.trim(),
        property: property.trim(),
        value: value.trim()
    };

    let rules = getSavedRules();
    rules.push(newRule);
    localStorage.setItem('cssRules', JSON.stringify(rules));

    applySavedRules();

    document.getElementById('css-selector').value = '';
    document.getElementById('css-property').value = '';
    document.getElementById('css-value').value = '';
}

function getSavedRules() {
    const rulesStr = localStorage.getItem('cssRules');
    let rules = [];
    try {
        rules = rulesStr ? JSON.parse(rulesStr) : [];
    } catch (e) {
        console.error("Error parsing cssRules from localStorage", e);
        localStorage.removeItem('cssRules');
    }
    return rules;
}

function applySavedRules() {
    const rules = getSavedRules();
    
    let styleTag = document.getElementById('dynamic-styles');
    if (!styleTag) {
        styleTag = document.createElement('style');
        styleTag.id = 'dynamic-styles';
        document.head.appendChild(styleTag);
    }

    let cssText = '';
    rules.forEach(rule => {
        cssText += `${rule.selector} { ${rule.property}: ${rule.value} !important; } `;
    });
    styleTag.textContent = cssText;

    const block2Container = document.getElementById('active-css-rules');
    if (block2Container) {
        block2Container.innerHTML = '<h4>Active Rules:</h4>';
        if (rules.length === 0) block2Container.innerHTML += '<small>None</small>';
        
        rules.forEach(rule => {
            const btn = document.createElement('button');
            btn.innerText = `[x] ${rule.selector} {${rule.property}: ${rule.value}}`;
            
            btn.style.display = 'block';
            btn.style.marginBottom = '5px';
            btn.style.cursor = 'pointer';
            btn.style.fontSize = '0.9em';
            
            btn.onclick = () => removeRule(rule.id);
            block2Container.appendChild(btn);
        });
    }
}

function removeRule(id) {
    let rules = getSavedRules();
    rules = rules.filter(r => r.id !== id);
    localStorage.setItem('cssRules', JSON.stringify(rules));
    applySavedRules();
}

function setupMobileEvents() {
    const blockX = document.getElementById('block-x');
    const blockY = document.getElementById('block-y');
    
    const LONG_PRESS_DURATION = 800; 

    const handleTouchStart = (e) => {
        const target = e.currentTarget;

        if (target.innerText.trim().includes('YBOX')) {
            let timer = setTimeout(() => {
                showCSSEditor();
                if (navigator.vibrate) navigator.vibrate(50);
            }, LONG_PRESS_DURATION);
            
            const handleTouchEndOrMove = () => {
                clearTimeout(timer);
                target.removeEventListener('touchend', handleTouchEndOrMove);
                target.removeEventListener('touchmove', handleTouchEndOrMove);
            };
            
            target.addEventListener('touchend', handleTouchEndOrMove);
            target.addEventListener('touchmove', handleTouchEndOrMove);
        }
    };
    
    if (blockX) blockX.addEventListener('touchstart', handleTouchStart);
    if (blockY) blockY.addEventListener('touchstart', handleTouchStart);
}