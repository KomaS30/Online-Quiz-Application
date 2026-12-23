/**
 * Question Database for QuizCraft
 * Each entry includes a category, question prompt, 4 options,
 * zero-based correctIndex, and a brief explanation shown after answering.
 */
window.QUIZ_QUESTIONS = [
  {
    id: 1,
    category: 'JavaScript',
    question: 'Which array method creates a new array with all elements that pass a test implemented by the provided function?',
    options: ['Array.prototype.map()', 'Array.prototype.filter()', 'Array.prototype.reduce()', 'Array.prototype.forEach()'],
    correctIndex: 1,
    explanation: 'filter() returns a new array containing only the elements for which the callback returns a truthy value.'
  },
  {
    id: 2,
    category: 'JavaScript',
    question: 'What is the result of typeof null in JavaScript?',
    options: ['"null"', '"undefined"', '"object"', '"boolean"'],
    correctIndex: 2,
    explanation: 'Due to a historical quirk from the first version of JavaScript, typeof null evaluates to "object".'
  },
  {
    id: 3,
    category: 'JavaScript',
    question: 'Which keyword declares a block-scoped variable whose reference cannot be reassigned?',
    options: ['var', 'let', 'const', 'static'],
    correctIndex: 2,
    explanation: 'const creates a block-scoped binding that cannot be reassigned after initialization.'
  },
  {
    id: 4,
    category: 'JavaScript',
    question: 'What does event.preventDefault() do inside an event listener?',
    options: [
      'Stops the event from bubbling up to parent elements',
      'Cancels the browser’s default action for that event',
      'Removes the event listener immediately',
      'Forces the event to run asynchronously'
    ],
    correctIndex: 1,
    explanation: 'preventDefault() stops the browser’s default behavior (such as form submission or link navigation), while stopPropagation() stops bubbling.'
  },
  {
    id: 5,
    category: 'JavaScript',
    question: 'Which method converts a JavaScript object into a JSON-formatted string?',
    options: ['JSON.parse()', 'JSON.stringify()', 'JSON.toObject()', 'Object.serialize()'],
    correctIndex: 1,
    explanation: 'JSON.stringify() serializes a JavaScript value into a JSON string; JSON.parse() does the reverse.'
  },
  {
    id: 6,
    category: 'HTML & CSS',
    question: 'Which HTML element is most semantically appropriate for the primary navigation links of a site?',
    options: ['<section>', '<aside>', '<nav>', '<header>'],
    correctIndex: 2,
    explanation: 'The <nav> element represents a section of a page whose purpose is to provide navigation links.'
  },
  {
    id: 7,
    category: 'HTML & CSS',
    question: 'In CSS Flexbox, which property aligns flex items along the cross axis?',
    options: ['justify-content', 'align-items', 'flex-direction', 'flex-wrap'],
    correctIndex: 1,
    explanation: 'align-items controls alignment on the cross axis, whereas justify-content aligns items along the main axis.'
  },
  {
    id: 8,
    category: 'HTML & CSS',
    question: 'What does the CSS unit "rem" stand for relative to?',
    options: [
      'The parent element’s font size',
      'The root (<html>) element’s font size',
      '1% of the viewport width',
      'The body element’s line-height'
    ],
    correctIndex: 1,
    explanation: 'rem (root em) is always relative to the font-size of the root <html> element, avoiding compounding inheritance.'
  },
  {
    id: 9,
    category: 'HTML & CSS',
    question: 'Which attribute makes an <input> field mandatory before a form can be submitted?',
    options: ['validate', 'mandatory', 'required', 'checked'],
    correctIndex: 2,
    explanation: 'The boolean required attribute instructs the browser to ensure the input has a value before form submission.'
  },
  {
    id: 10,
    category: 'HTML & CSS',
    question: 'Which CSS property creates space *inside* an element’s border around its content?',
    options: ['margin', 'padding', 'gap', 'outline-offset'],
    correctIndex: 1,
    explanation: 'Padding is the inner spacing between an element’s content and its border; margin is outside the border.'
  },
  {
    id: 11,
    category: 'Web & DOM',
    question: 'Which DOM method returns the first element within the document that matches a CSS selector?',
    options: ['document.getElementById()', 'document.querySelector()', 'document.querySelectorAll()', 'document.getElementsByClassName()'],
    correctIndex: 1,
    explanation: 'document.querySelector() returns the first matching Element, or null if no matches are found.'
  },
  {
    id: 12,
    category: 'Web & DOM',
    question: 'Which HTTP status code indicates that a requested resource was not found on the server?',
    options: ['200', '301', '404', '500'],
    correctIndex: 2,
    explanation: '404 Not Found means the server cannot find the requested resource.'
  },
  {
    id: 13,
    category: 'Web & DOM',
    question: 'Where does window.localStorage store data?',
    options: [
      'In the browser, persisting across page reloads and sessions for that origin',
      'On the web server’s database',
      'Only until the current browser tab is closed',
      'Inside HTTP request headers automatically'
    ],
    correctIndex: 0,
    explanation: 'localStorage persists key-value pairs per origin across browser restarts, unlike sessionStorage which clears when the tab closes.'
  },
  {
    id: 14,
    category: 'Web & DOM',
    question: 'Which property is safest and fastest when inserting plain text (without HTML parsing) into a DOM element?',
    options: ['innerHTML', 'outerHTML', 'textContent', 'insertAdjacentHTML'],
    correctIndex: 2,
    explanation: 'textContent sets raw text without parsing HTML, preventing accidental XSS vulnerabilities and avoiding HTML parser overhead.'
  },
  {
    id: 15,
    category: 'Web & DOM',
    question: 'What is the purpose of the aria-live attribute in HTML?',
    options: [
      'To stream live video inside a canvas',
      'To announce dynamic content updates to screen readers',
      'To keep a WebSocket connection open',
      'To enable CSS keyframe animations'
    ],
    correctIndex: 1,
    explanation: 'aria-live marks a region whose dynamic updates should be announced by assistive technologies such as screen readers.'
  }
];
