const INLINE_SCRIPT_ESCAPES = {
   "<": "\\u003c",
   ">": "\\u003e",
   "&": "\\u0026",
   "\u2028": "\\u2028",
   "\u2029": "\\u2029",
};

module.exports = (value) => {
   return JSON.stringify(value).replace(
      /[<>&\u2028\u2029]/g,
      (character) => INLINE_SCRIPT_ESCAPES[character]
   );
};
