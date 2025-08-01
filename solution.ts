import readline from 'readline';

export default function main(): Promise<void> {
  return new Promise((resolve) => {
    console.log("Калькулятор запущен (введите 'exit' для выхода)");

    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    let num1: number | null = null;
    let num2: number | null = null;
    let operator: string | null = null;

    const askNumber = (prompt: string, callback: (n: number) => void) => {
      rl.question(prompt, (input) => {
        if (input.toLowerCase() === 'exit') {
          rl.close();
          console.log('Калькулятор завершен');
          resolve();
          return;
        }
        const n = Number(input);
        if (isNaN(n)) {
          console.log('Некорректное значение');
          askNumber(prompt, callback);
          return;
        }
        callback(n);
      });
    };

    const askOperator = () => {
      rl.question('Введите оператор +, -, *, /: ', (input) => {
        if (input.toLowerCase() === 'exit') {
          rl.close();
          console.log('Калькулятор завершен');
          resolve();
          return;
        }
        if (!['+', '-', '*', '/'].includes(input)) {
          console.log('Неверный оператор');
          askOperator();
          return;
        }
        operator = input;
        askNumber('Введите число: ', (n) => {
          num2 = n;
          if (operator === '/' && num2 === 0) {
            console.log('Деление на ноль');
            // Запрашиваем второй операнд повторно
            askNumber('Введите число: ', (nn) => {
              num2 = nn;
              calculateAndShow();
            });
            return;
          }
          calculateAndShow();
        });
      });
    };

    const calculateAndShow = () => {
      if (num1 === null || num2 === null || operator === null) {
        start();
        return;
      }
      let result: number;
      switch (operator) {
        case '+':
          result = num1 + num2;
          break;
        case '-':
          result = num1 - num2;
          break;
        case '*':
          result = num1 * num2;
          break;
        case '/':
          result = num1 / num2;
          break;
        default:
          start();
          return;
      }
      result = Math.round(result * 100000) / 100000;
      console.log(`Результат: ${result}`);
      start();
    };

    const start = () => {
      num1 = null;
      num2 = null;
      operator = null;
      askNumber('Введите число: ', (n) => {
        num1 = n;
        askOperator();
      });
    };

    start();
  });
}

if (require.main === module) {
  main();
}