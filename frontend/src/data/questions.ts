import type { Question } from '../types/question'

const questions: Question[] = [
  // ── JavaScript ──
  {
    id: 'js-1', topicId: 'javascript', type: 'mcq',
    question: { vi: 'Kết quả của `typeof null` trong JavaScript là gì?', en: 'What is the output of `typeof null` in JavaScript?' },
    options: [
      { vi: '"null"', en: '"null"' },
      { vi: '"undefined"', en: '"undefined"' },
      { vi: '"object"', en: '"object"' },
      { vi: '"boolean"', en: '"boolean"' },
    ],
    correctAnswers: [2],
    explanation: { vi: '`typeof null` trả về "object". Đây là một bug nổi tiếng trong JS từ phiên bản đầu tiên.', en: '`typeof null` returns "object". This is a well-known bug in JavaScript since its first version.' },
  },
  {
    id: 'js-2', topicId: 'javascript', type: 'true-false',
    question: { vi: '`let` và `const` được hoisting nhưng không được khởi tạo, dẫn đến "Temporal Dead Zone".', en: '`let` and `const` declarations are hoisted but not initialized, leading to a "Temporal Dead Zone".' },
    options: [{ vi: 'Đúng', en: 'True' }, { vi: 'Sai', en: 'False' }],
    correctAnswers: [0],
    explanation: { vi: 'Đúng! `let` và `const` được hoisting lên đầu block scope nhưng không khởi tạo cho đến khi gặp dòng khai báo.', en: 'Correct! `let` and `const` are hoisted to the top of their block scope but remain uninitialized until their declaration is executed.' },
  },
  {
    id: 'js-3', topicId: 'javascript', type: 'multi-select',
    question: { vi: 'Những giá trị nào là falsy trong JavaScript? (Chọn tất cả đáp án đúng)', en: 'Which of the following are falsy values in JavaScript? (Select all that apply)' },
    options: [
      { vi: '0', en: '0' }, { vi: '""', en: '""' }, { vi: 'null', en: 'null' },
      { vi: '"false"', en: '"false"' }, { vi: 'undefined', en: 'undefined' }, { vi: '[]', en: '[]' },
    ],
    correctAnswers: [0, 1, 2, 4],
    explanation: { vi: '0, "", null và undefined là falsy. "false" là chuỗi không rỗng (truthy), [] là mảng rỗng (truthy).', en: '0, "", null, and undefined are falsy. "false" is a non-empty string (truthy), and [] is an empty array (truthy).' },
  },
  {
    id: 'js-4', topicId: 'javascript', type: 'mcq',
    question: { vi: '`Promise.allSettled()` trả về gì?', en: 'What does `Promise.allSettled()` return?' },
    options: [
      { vi: 'Một Promise resolve khi Promise đầu tiên resolve', en: 'A promise that resolves when the first promise resolves' },
      { vi: 'Một Promise reject khi bất kỳ Promise nào reject', en: 'A promise that rejects when any promise rejects' },
      { vi: 'Một Promise resolve khi tất cả Promises đã settled (fulfilled hoặc rejected)', en: 'A promise that resolves when all promises have settled (fulfilled or rejected)' },
      { vi: 'Một Promise resolve với kết quả nhanh nhất', en: 'A promise that resolves with the fastest result' },
    ],
    correctAnswers: [2],
    explanation: { vi: '`Promise.allSettled()` chờ tất cả promises settled và trả về mảng các object kết quả.', en: '`Promise.allSettled()` waits for all promises to settle and returns an array of result objects.' },
  },
  {
    id: 'js-5', topicId: 'javascript', type: 'essay',
    question: { vi: 'Giải thích sự khác nhau giữa `==` và `===` trong JavaScript. Cho ví dụ trường hợp chúng cho kết quả khác nhau.', en: 'Explain the difference between `==` and `===` in JavaScript. Give an example where they produce different results.' },
    options: [],
    correctAnswers: [],
    explanation: { vi: '`==` thực hiện ép kiểu trước khi so sánh, `===` kiểm tra cả giá trị và kiểu dữ liệu. VD: `1 == "1"` là true, nhưng `1 === "1"` là false.', en: '`==` performs type coercion before comparison, while `===` checks both value and type. Example: `1 == "1"` is true, but `1 === "1"` is false.' },
    keywords: [
      { vi: 'ép kiểu', en: 'type coercion' },
      { vi: 'giá trị', en: 'value' },
      { vi: 'kiểu dữ liệu', en: 'type' },
      { vi: 'so sánh', en: 'comparison' },
      { vi: 'strict', en: 'strict' },
      { vi: 'loose', en: 'loose' },
    ],
  },

  // ── React ──
  {
    id: 'react-1', topicId: 'react', type: 'mcq',
    question: { vi: 'Mục đích của cleanup function trong `useEffect` là gì?', en: 'What is the purpose of `useEffect` cleanup function?' },
    options: [
      { vi: 'Tối ưu hiệu suất render', en: 'To optimize rendering performance' },
      { vi: 'Dọn dẹp side effects như subscriptions hoặc timers khi component unmount', en: 'To clean up side effects like subscriptions or timers when a component unmounts' },
      { vi: 'Reset lại state của component', en: 'To reset component state' },
      { vi: 'Ngăn memory leaks chỉ trong class components', en: 'To prevent memory leaks in class components only' },
    ],
    correctAnswers: [1],
    explanation: { vi: 'Cleanup function trong useEffect chạy trước khi component unmount và trước khi effect chạy lại, ngăn memory leaks.', en: 'The cleanup function runs before unmount and before the effect re-runs, preventing memory leaks.' },
  },
  {
    id: 'react-2', topicId: 'react', type: 'true-false',
    question: { vi: 'Trong React, gọi `setState` luôn gây ra re-render ngay lập tức.', en: 'In React, calling `setState` always triggers an immediate re-render.' },
    options: [{ vi: 'Đúng', en: 'True' }, { vi: 'Sai', en: 'False' }],
    correctAnswers: [1],
    explanation: { vi: 'Sai. React gom các state updates lại (batching) để tối ưu hiệu suất. React 18+ tự động batch tất cả state updates.', en: 'False. React batches state updates for performance. In React 18+, all state updates are automatically batched.' },
  },
  {
    id: 'react-3', topicId: 'react', type: 'multi-select',
    question: { vi: 'Những hooks nào sau đây là React hooks hợp lệ? (Chọn tất cả đáp án đúng)', en: 'Which of the following are valid React hooks? (Select all that apply)' },
    options: [
      { vi: 'useEffect', en: 'useEffect' }, { vi: 'useContext', en: 'useContext' },
      { vi: 'useHistory', en: 'useHistory' }, { vi: 'useMemo', en: 'useMemo' },
      { vi: 'useWatch', en: 'useWatch' }, { vi: 'useCallback', en: 'useCallback' },
    ],
    correctAnswers: [0, 1, 3, 5],
    explanation: { vi: 'useEffect, useContext, useMemo, useCallback là React hooks. useHistory thuộc React Router, useWatch không tồn tại trong React.', en: 'useEffect, useContext, useMemo, and useCallback are built-in React hooks. useHistory is from React Router, useWatch does not exist.' },
  },
  {
    id: 'react-4', topicId: 'react', type: 'essay',
    question: { vi: 'Sự khác nhau giữa controlled và uncontrolled components trong React là gì? Khi nào nên dùng mỗi loại?', en: 'What is the difference between controlled and uncontrolled components in React? When would you use each?' },
    options: [],
    correctAnswers: [],
    explanation: { vi: 'Controlled components quản lý form data qua React state. Uncontrolled dùng DOM qua refs. Dùng controlled cho validation/form phức tạp, uncontrolled cho form đơn giản.', en: 'Controlled components have form data handled by React state. Uncontrolled let DOM handle data via refs. Use controlled for validation, uncontrolled for simple forms.' },
    keywords: [
      { vi: 'controlled', en: 'controlled' },
      { vi: 'uncontrolled', en: 'uncontrolled' },
      { vi: 'state', en: 'state' },
      { vi: 'refs', en: 'refs' },
      { vi: 'form', en: 'form' },
      { vi: 'validation', en: 'validation' },
      { vi: 'DOM', en: 'DOM' },
    ],
  },

  // ── TypeScript ──
  {
    id: 'ts-1', topicId: 'typescript', type: 'mcq',
    question: { vi: 'Sự khác biệt giữa `interface` và `type` trong TypeScript là gì?', en: 'What is the difference between `interface` and `type` in TypeScript?' },
    options: [
      { vi: 'Chúng hoàn toàn giống nhau', en: 'They are exactly the same' },
      { vi: 'Interface có thể extend, type thì không', en: 'Interfaces can be extended, types cannot' },
      { vi: 'Interface hỗ trợ declaration merging, type hỗ trợ union types', en: 'Interfaces support declaration merging, types support union types' },
      { vi: 'Type compile nhanh hơn', en: 'Types are faster to compile' },
    ],
    correctAnswers: [2],
    explanation: { vi: 'Interface hỗ trợ declaration merging (khai báo cùng tên nhiều lần). Type hỗ trợ union và intersection types tự nhiên hơn.', en: 'Interfaces support declaration merging. Types support union and intersection types more naturally.' },
  },
  {
    id: 'ts-2', topicId: 'typescript', type: 'true-false',
    question: { vi: '`unknown` là kiểu dữ liệu an toàn hơn `any` trong TypeScript.', en: '`unknown` type is a type-safe alternative to `any` in TypeScript.' },
    options: [{ vi: 'Đúng', en: 'True' }, { vi: 'Sai', en: 'False' }],
    correctAnswers: [0],
    explanation: { vi: 'Đúng! `unknown` yêu cầu kiểm tra kiểu trước khi thao tác, không như `any` bỏ qua tất cả type checks.', en: 'Correct! `unknown` requires type checking before operations, unlike `any` which bypasses all type checks.' },
  },
  {
    id: 'ts-3', topicId: 'typescript', type: 'multi-select',
    question: { vi: 'Utility types nào tạo kiểu mới từ kiểu có sẵn? (Chọn tất cả đáp án đúng)', en: 'Which TypeScript utility types create a new type from an existing type? (Select all)' },
    options: [
      { vi: 'Partial<T>', en: 'Partial<T>' }, { vi: 'Required<T>', en: 'Required<T>' },
      { vi: 'Readonly<T>', en: 'Readonly<T>' }, { vi: 'Abstract<T>', en: 'Abstract<T>' },
      { vi: 'Pick<T, K>', en: 'Pick<T, K>' },
    ],
    correctAnswers: [0, 1, 2, 4],
    explanation: { vi: 'Partial, Required, Readonly và Pick đều là utility types. Abstract<T> không tồn tại trong TypeScript.', en: 'Partial, Required, Readonly, and Pick are all utility types. Abstract<T> is not a built-in TypeScript utility type.' },
  },

  // ── HTML ──
  {
    id: 'html-1', topicId: 'html', type: 'mcq',
    question: { vi: 'Thẻ HTML nào dùng cho nội dung chính của trang?', en: 'Which HTML element is used for the main content unique to a page?' },
    options: [
      { vi: '<div>', en: '<div>' }, { vi: '<section>', en: '<section>' },
      { vi: '<main>', en: '<main>' }, { vi: '<article>', en: '<article>' },
    ],
    correctAnswers: [2],
    explanation: { vi: 'Thẻ <main> đại diện cho nội dung chính của <body>. Mỗi trang chỉ nên có một thẻ <main>.', en: 'The <main> element represents the dominant content of <body>. It should be unique to the document.' },
  },
  {
    id: 'html-2', topicId: 'html', type: 'true-false',
    question: { vi: 'Thẻ `<meta charset="UTF-8">` phải được đặt trong 1024 bytes đầu tiên của tài liệu HTML.', en: 'The `<meta charset="UTF-8">` tag must be placed within the first 1024 bytes of the HTML document.' },
    options: [{ vi: 'Đúng', en: 'True' }, { vi: 'Sai', en: 'False' }],
    correctAnswers: [0],
    explanation: { vi: 'Đúng! Trình duyệt chỉ kiểm tra 1024 bytes đầu tiên để xác định encoding.', en: 'Correct! Browsers only look at the first 1024 bytes to determine character encoding.' },
  },

  // ── CSS ──
  {
    id: 'css-1', topicId: 'css', type: 'mcq',
    question: { vi: 'Giá trị mặc định của thuộc tính `position` trong CSS là gì?', en: 'What is the default value of `position` in CSS?' },
    options: [
      { vi: 'relative', en: 'relative' }, { vi: 'absolute', en: 'absolute' },
      { vi: 'static', en: 'static' }, { vi: 'fixed', en: 'fixed' },
    ],
    correctAnswers: [2],
    explanation: { vi: 'Giá trị mặc định là `static`. Phần tử với position static không bị ảnh hưởng bởi top, bottom, left, right.', en: 'The default is `static`. Elements with static positioning are not affected by top/bottom/left/right.' },
  },
  {
    id: 'css-2', topicId: 'css', type: 'multi-select',
    question: { vi: 'Giá trị CSS display nào hợp lệ? (Chọn tất cả đáp án đúng)', en: 'Which are valid CSS display values? (Select all)' },
    options: [
      { vi: 'flex', en: 'flex' }, { vi: 'grid', en: 'grid' },
      { vi: 'inline-block', en: 'inline-block' }, { vi: 'table-cell', en: 'table-cell' },
      { vi: 'hidden', en: 'hidden' },
    ],
    correctAnswers: [0, 1, 2, 3],
    explanation: { vi: 'flex, grid, inline-block, table-cell là display hợp lệ. `hidden` là giá trị của `visibility`, không phải `display`.', en: '`hidden` is a value for `visibility`, not `display`.' },
  },

  // ── Node.js ──
  {
    id: 'node-1', topicId: 'nodejs', type: 'mcq',
    question: { vi: 'Event loop trong Node.js là gì?', en: 'What is the event loop in Node.js?' },
    options: [
      { vi: 'Vòng lặp xử lý sự kiện giao diện', en: 'A loop that processes UI events' },
      { vi: 'Cơ chế cho phép Node.js thực hiện non-blocking I/O', en: 'A mechanism for non-blocking I/O operations' },
      { vi: 'Vòng lặp duyệt mảng', en: 'A loop for iterating over arrays' },
      { vi: 'Design pattern xử lý lỗi', en: 'A design pattern for handling errors' },
    ],
    correctAnswers: [1],
    explanation: { vi: 'Event loop cho phép Node.js thực hiện non-blocking I/O dù JavaScript chỉ chạy trên 1 thread.', en: 'The event loop allows Node.js to perform non-blocking I/O despite JavaScript being single-threaded.' },
  },
  {
    id: 'node-2', topicId: 'nodejs', type: 'true-false',
    question: { vi: 'Node.js mặc định là multi-threaded.', en: 'Node.js is multi-threaded by default.' },
    options: [{ vi: 'Đúng', en: 'True' }, { vi: 'Sai', en: 'False' }],
    correctAnswers: [1],
    explanation: { vi: 'Sai. Node.js chạy JS trên một thread duy nhất sử dụng event loop. Tuy nhiên có thể dùng worker threads cho CPU-intensive tasks.', en: 'False. Node.js runs JS on a single thread. However, it can use worker threads for CPU-intensive tasks.' },
  },

  // ── Python ──
  {
    id: 'py-1', topicId: 'python', type: 'mcq',
    question: { vi: 'Decorator trong Python là gì?', en: 'What is a decorator in Python?' },
    options: [
      { vi: 'Design pattern để trang trí output', en: 'A design pattern for styling output' },
      { vi: 'Hàm nhận một hàm khác và mở rộng hành vi mà không sửa đổi nó', en: 'A function that wraps another function to extend its behavior' },
      { vi: 'Class kế thừa đa cấp', en: 'A class with multiple inheritance' },
      { vi: 'Phương thức mã hóa dữ liệu', en: 'A method for encrypting data' },
    ],
    correctAnswers: [1],
    explanation: { vi: 'Decorator là hàm bao bọc hàm khác để mở rộng chức năng. Sử dụng cú pháp @decorator.', en: 'A decorator wraps another function to extend its behavior using the @decorator syntax.' },
  },
  {
    id: 'py-2', topicId: 'python', type: 'multi-select',
    question: { vi: 'Kiểu dữ liệu nào là mutable trong Python? (Chọn tất cả đáp án đúng)', en: 'Which are mutable data types in Python? (Select all)' },
    options: [
      { vi: 'list', en: 'list' }, { vi: 'tuple', en: 'tuple' },
      { vi: 'dict', en: 'dict' }, { vi: 'set', en: 'set' },
      { vi: 'str', en: 'str' }, { vi: 'frozenset', en: 'frozenset' },
    ],
    correctAnswers: [0, 2, 3],
    explanation: { vi: 'list, dict và set là mutable. tuple, str và frozenset là immutable.', en: 'list, dict, and set are mutable. tuple, str, and frozenset are immutable.' },
  },

  // ── System Design ──
  {
    id: 'sd-1', topicId: 'system-design', type: 'mcq',
    question: { vi: 'CAP theorem là gì?', en: 'What is the CAP theorem?' },
    options: [
      { vi: 'Định lý về tối ưu CPU, API và Protocol', en: 'A theorem about CPU, API, and Protocol optimization' },
      { vi: 'Hệ thống phân tán chỉ đảm bảo được 2/3: Consistency, Availability, Partition tolerance', en: 'A distributed system can only guarantee 2 of 3: Consistency, Availability, Partition tolerance' },
      { vi: 'Nguyên tắc thiết kế cache', en: 'A design principle for caching systems' },
      { vi: 'Mô hình bảo mật xác thực', en: 'A security model for authentication' },
    ],
    correctAnswers: [1],
    explanation: { vi: 'CAP theorem nói rằng hệ thống phân tán chỉ có thể đảm bảo 2 trong 3: Consistency, Availability và Partition tolerance.', en: 'The CAP theorem states a distributed system can only provide 2 of 3 guarantees.' },
  },
  {
    id: 'sd-2', topicId: 'system-design', type: 'essay',
    question: { vi: 'Thiết kế dịch vụ rút gọn URL (như bit.ly). Các thành phần chính là gì và xử lý lưu lượng cao như thế nào?', en: 'Design a URL shortener (like bit.ly). What are the key components and how would you handle high traffic?' },
    options: [],
    correctAnswers: [],
    explanation: { vi: 'Thành phần chính: Hash/ID generator, database (key-value store), cache (Redis), load balancer. Xử lý tải cao bằng horizontal scaling, CDN, read replicas.', en: 'Key components: Hash/ID generator, database, cache (Redis), load balancer. Handle high traffic with horizontal scaling, CDN, read replicas.' },
    keywords: [
      { vi: 'hash', en: 'hash' },
      { vi: 'database', en: 'database' },
      { vi: 'cache', en: 'cache' },
      { vi: 'Redis', en: 'Redis' },
      { vi: 'load balancer', en: 'load balancer' },
      { vi: 'scaling', en: 'scaling' },
      { vi: 'CDN', en: 'CDN' },
      { vi: 'key-value', en: 'key-value' },
    ],
  },

  // ── Database ──
  {
    id: 'db-1', topicId: 'database', type: 'mcq',
    question: { vi: 'Sự khác biệt giữa SQL và NoSQL là gì?', en: 'What is the difference between SQL and NoSQL databases?' },
    options: [
      { vi: 'SQL nhanh hơn NoSQL', en: 'SQL is faster than NoSQL' },
      { vi: 'SQL dùng schema có quan hệ, NoSQL dùng schema linh hoạt (document, key-value...)', en: 'SQL uses structured schemas with relations, NoSQL uses flexible schemas' },
      { vi: 'NoSQL không thể xử lý transactions', en: 'NoSQL cannot handle transactions' },
      { vi: 'SQL chỉ hoạt động với số', en: 'SQL only works with numbers' },
    ],
    correctAnswers: [1],
    explanation: { vi: 'SQL databases dùng schema có cấu trúc với bảng và quan hệ. NoSQL cung cấp schema linh hoạt với nhiều mô hình dữ liệu.', en: 'SQL uses structured schemas with tables and relations. NoSQL offers flexible schemas with various data models.' },
  },
  {
    id: 'db-2', topicId: 'database', type: 'true-false',
    question: { vi: 'Index trong database luôn cải thiện hiệu suất truy vấn.', en: 'An index in a database always improves query performance.' },
    options: [{ vi: 'Đúng', en: 'True' }, { vi: 'Sai', en: 'False' }],
    correctAnswers: [1],
    explanation: { vi: 'Sai. Index tăng tốc đọc nhưng làm chậm ghi (INSERT, UPDATE, DELETE) vì index cũng phải được cập nhật.', en: 'False. Indexes speed up reads but slow down writes because the index must also be updated.' },
  },

  // ── Docker / K8s ──
  {
    id: 'dk-1', topicId: 'docker-k8s', type: 'mcq',
    question: { vi: 'Sự khác biệt giữa Docker image và container là gì?', en: 'What is the difference between a Docker image and a container?' },
    options: [
      { vi: 'Chúng giống nhau', en: 'They are the same' },
      { vi: 'Image là template, container là instance đang chạy của image đó', en: 'An image is a template, a container is a running instance of that image' },
      { vi: 'Container là template, image là instance đang chạy', en: 'A container is a template, an image is a running instance' },
      { vi: 'Image cho dev, container cho production', en: 'Images for dev, containers for production' },
    ],
    correctAnswers: [1],
    explanation: { vi: 'Docker image là template chỉ đọc. Container là instance có thể chạy được của image.', en: 'A Docker image is a read-only template. A container is a runnable instance of an image.' },
  },

  // ── Git ──
  {
    id: 'git-1', topicId: 'git', type: 'mcq',
    question: { vi: 'Sự khác biệt giữa `git merge` và `git rebase` là gì?', en: 'What is the difference between `git merge` and `git rebase`?' },
    options: [
      { vi: 'Chúng giống hệt nhau', en: 'They do exactly the same thing' },
      { vi: 'Merge tạo merge commit giữ lịch sử, rebase viết lại lịch sử bằng cách replay commits', en: 'Merge creates a merge commit, rebase rewrites history by replaying commits' },
      { vi: 'Rebase luôn an toàn hơn merge', en: 'Rebase is always safer than merge' },
      { vi: 'Merge xóa source branch', en: 'Merge deletes the source branch' },
    ],
    correctAnswers: [1],
    explanation: { vi: 'Merge tạo merge commit kết hợp lịch sử. Rebase di chuyển commits tạo lịch sử tuyến tính nhưng viết lại commit hashes.', en: 'Merge creates a merge commit. Rebase moves commits creating linear history but rewrites commit hashes.' },
  },
  {
    id: 'git-2', topicId: 'git', type: 'true-false',
    question: { vi: '`git stash` lưu vĩnh viễn các thay đổi chưa commit.', en: '`git stash` permanently saves your uncommitted changes.' },
    options: [{ vi: 'Đúng', en: 'True' }, { vi: 'Sai', en: 'False' }],
    correctAnswers: [1],
    explanation: { vi: 'Sai. `git stash` chỉ lưu tạm. Có thể lấy lại bằng `git stash pop` hoặc `git stash apply`.', en: 'False. `git stash` temporarily shelves changes. Re-apply with `git stash pop` or `git stash apply`.' },
  },
]

export function getQuestionsByTopic(topicId: string): Question[] {
  return questions.filter((q) => q.topicId === topicId)
}

export function getRandomQuestions(topicId: string, count: number = 5): Question[] {
  const topicQuestions = getQuestionsByTopic(topicId)
  const shuffled = [...topicQuestions].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, Math.min(count, shuffled.length))
}

export function getQuestionsForQuiz(topicId: string, count: number = 5): Question[] {
  const topicQuestions = getRandomQuestions(topicId, count)
  if (topicQuestions.length >= count) return topicQuestions
  const others = questions
    .filter((q) => q.topicId !== topicId)
    .sort(() => Math.random() - 0.5)
    .slice(0, count - topicQuestions.length)
  return [...topicQuestions, ...others]
}

export default questions
