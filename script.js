'use strict';

const displayEquation = document.querySelector('.d');
const displayValue = document.querySelector('.dv');
const calculatorButtons = document.querySelectorAll('.row');

let numbers = [];
let operators = [];
let calculated = false;

const isNumberKey = (key) => !isNaN(parseInt(key)) || key === '.';
const isOperatorKey = (key) => ['+', '-', 'x', '/'].includes(key);

const mapKeyboardKey = (keyboardKey) => {
    switch (keyboardKey) {
        case 'Enter':
        case '=':
            return 'eq';
        case 'c':
        case 'C':
        case 'Delete':
            return 'c';
        case '*':
            return 'x';
        case '-':
        case '+':
        case '/':
        case '.':
            return keyboardKey;
        default:
            if (keyboardKey >= '0' && keyboardKey <= '9') {
                return keyboardKey;
            }
            return null;
    }
};

const getPrecedence = (operator) => {
    if (operator === 'x' || operator === '/') return 2;
    if (operator === '+' || operator === '-') return 1;
    return 0;
};

// --- Core Calculation Logic ---

const operate = (num1, op, num2) => {
    switch (op) {
        case '+':
            return num1 + num2;
        case '-':
            return num1 - num2;
        case 'x':
            return num1 * num2;
        case '/':
            if (num2 === 0) {
                return NaN;
            }
            return num1 / num2;
        default:
            return 0;
    }
};

const parseEquation = (equation) => {
    numbers = [];
    operators = [];
    let currentNumber = '';

    for (let i = 0; i < equation.length; i++) {
        const char = equation[i];

        if (isNumberKey(char)) {
            currentNumber += char;
        } else if (isOperatorKey(char)) {
            if (currentNumber !== '') {
                numbers.push(parseFloat(currentNumber));
                currentNumber = '';
            }
            operators.push(char);
        }
    }
    if (currentNumber !== '') {
        numbers.push(parseFloat(currentNumber));
    }
};

const calculateResult = () => {
    parseEquation(displayEquation.textContent);

    if (numbers.length === 0) return 0;
    if (numbers.length === 1 && operators.length === 0) return numbers[0];
    
    if (numbers.length <= operators.length) {
        operators.pop();
    }

    while (operators.length > 0) {
        let highestPrecedence = 0;
        let indexToSolve = -1;

        for (let i = 0; i < operators.length; i++) {
            const precedence = getPrecedence(operators[i]);
            if (precedence >= highestPrecedence) {
                highestPrecedence = precedence;
                indexToSolve = i;
            }
        }

        if (indexToSolve === -1) break;

        const num1 = numbers[indexToSolve];
        const num2 = numbers[indexToSolve + 1];
        const op = operators[indexToSolve];

        const result = operate(num1, op, num2);

        if (isNaN(result)) {
            return "Error: Div by 0";
        }

        numbers.splice(indexToSolve, 2, result);
        operators.splice(indexToSolve, 1);
    }

    const finalResult = numbers[0];
    if (typeof finalResult === 'number') {
        return parseFloat(finalResult.toFixed(10));
    }
    return finalResult;
};

// --- Button/Key Handling Logic ---

const processKeyInput = (key) => {
    let currentDisplay = displayEquation.textContent;

    if (key === 'c') {
        displayEquation.textContent = '0';
        displayValue.textContent = '= 0';
        calculated = false;
        return;
    }

    if (isNumberKey(key)) {
        if (calculated) {
            currentDisplay = '0';
            calculated = false;
        }

        if (currentDisplay === '0' && key !== '.') {
            currentDisplay = '';
        }

        if (key === '.') {
            const lastNumMatch = currentDisplay.match(/[\d\.]*$/);
            if (lastNumMatch && lastNumMatch[0].includes('.')) {
                return;
            }
        }

        displayEquation.textContent = currentDisplay + key;
        return;
    }

    if (isOperatorKey(key)) {
        calculated = false;
        
        if (currentDisplay === '0') return;

        const lastChar = currentDisplay.slice(-1);

        if (isOperatorKey(lastChar)) {
            displayEquation.textContent = currentDisplay.slice(0, -1) + key;
        } else {
            displayEquation.textContent = currentDisplay + key;
        }
        return;
    }

    if (key === 'eq') {
        const result = calculateResult();
        
        if (typeof result === 'string' && result.startsWith('Error')) {
             displayValue.textContent = result;
             displayEquation.textContent = '0'; 
             calculated = false;
        } else {
            displayValue.textContent = `= ${result}`;
            displayEquation.textContent = String(result);
            calculated = true;
        }
        return;
    }
};

// --- Event Handlers ---
calculatorButtons.forEach(row => {
    row.addEventListener("click", function (e) {
        const target = e.target.closest('.btn');
        if (!target) return;

        const key = target.dataset.k;

        const h2Element = e.target.tagName === "H2" ? e.target : target.querySelector('h2');
        if (h2Element) {
            h2Element.classList.add('text-translate');
            setTimeout(() => h2Element.classList.remove('text-translate'), 100);
        }

        processKeyInput(key);
    });
});

// --- Keydown Handler for keyboard input (NEW FUNCTIONALITY) ---
document.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
        e.preventDefault(); 
    }
    
    const key = mapKeyboardKey(e.key);

    if (key) {
        const targetButton = document.querySelector(`.btn[data-k="${key}"]`);
        
        if (targetButton) {
            const h2Element = targetButton.querySelector('h2');
            if (h2Element) {
                h2Element.classList.add('text-translate');
                setTimeout(() => h2Element.classList.remove('text-translate'), 100);
            }
        }

        processKeyInput(key);
    }
});