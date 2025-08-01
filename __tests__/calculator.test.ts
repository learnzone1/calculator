import readline, { Interface } from 'readline';
import { Readable } from 'stream';
import main from '../solution'; // предполагается, что основной файл называется main.ts

let consoleOutput: string[] = [];
let answersQueue: string[] = [];
let closeHandler: (() => void) | undefined;

jest.mock('readline');

const mockedCreateInterface = readline.createInterface as jest.Mock;

beforeEach(() => {
  consoleOutput = [];
  answersQueue = [];
  closeHandler = undefined;

  jest.spyOn(console, 'log').mockImplementation((...args: unknown[]) => {
    consoleOutput.push(args.join(' '));
  });

  mockedCreateInterface.mockImplementation(() => {
    return {
      question: (prompt: string, callback: (answer: string) => void) => {
        const answer = answersQueue.shift();
        if (answer !== undefined) {
          callback(answer);
        }
      },
      close: () => {
        if (closeHandler) closeHandler();
      },
      on: (_event: string, handler: () => void) => {
        closeHandler = handler;
      }
    } as unknown as Interface;
  });
});

afterEach(() => {
  jest.restoreAllMocks();
});

function runCalculatorWithInputs(inputs: string[]) {
  answersQueue = [...inputs];
  return main();
}

describe('Калькулятор', () => {
  it('должен запуститься и завершиться', async () => {
    await runCalculatorWithInputs(['exit']);
    expect(consoleOutput).toContain("Калькулятор запущен (введите 'exit' для выхода)");
    expect(consoleOutput).toContain('Калькулятор завершен');
  });

  it('должен обрабатывать нечисловой ввод', async () => {
    await runCalculatorWithInputs(['abc', '1', '+', '2', 'exit']);
    expect(consoleOutput).toContain('Некорректное значение');
  });

  it('должен обрабатывать недопустимый оператор', async () => {
    await runCalculatorWithInputs(['1', '#', '2', 'exit']);
    expect(consoleOutput).toContain('Неверный оператор');
  });

  it('должен обрабатывать деление на ноль', async () => {
    await runCalculatorWithInputs(['10', '/', '0', 'exit']);
    expect(consoleOutput).toContain('Деление на ноль');
  });

  it('выполняет корректную операцию сложения', async () => {
    await runCalculatorWithInputs(['5', '+', '3', 'exit']);
    const resultLine = consoleOutput.find(line => line.includes('Результат'));
    expect(resultLine).toContain('Результат: 8');
  });

  it('выполняет вычитание и умножение', async () => {
    await runCalculatorWithInputs(['10', '-', '4', '2', '*', '5', 'exit']);
    const results = consoleOutput.filter(line => line.startsWith('Результат:'));
    expect(results[0]).toContain('Результат: 6');  // 10 - 4 = 6
    expect(results[1]).toContain('Результат: 10'); // 2 * 5 = 10
  });
});