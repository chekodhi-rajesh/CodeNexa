// Lesson links and practice questions for the library entries that were in the first version of the library.
// q = [question, answer, expected result, optional setup code]
export const extras = {
 "print": {
  "day": 1,
  "q": [
   "Write a call that prints Hi and Bob joined by a dash: Hi-Bob.",
   "print(\"Hi\", \"Bob\", sep=\"-\")",
   "out:Hi-Bob"
  ]
 },
 "input": {
  "day": 7,
  "q": [
   "Write an expression that reads a whole number from the user.",
   "int(input())",
   "skip"
  ]
 },
 "type": {
  "day": 3,
  "q": [
   "Write an expression that gives the type of \"5\".",
   "type(\"5\")",
   "str"
  ]
 },
 "int": {
  "day": 4,
  "q": [
   "Write an expression that turns \"15\" into the number 15.",
   "int(\"15\")",
   "15"
  ]
 },
 "float": {
  "day": 4,
  "q": [
   "Write an expression that turns \"3.14\" into a decimal number.",
   "float(\"3.14\")",
   "3.14"
  ]
 },
 "str": {
  "day": 4,
  "q": [
   "Given n = 7, write an expression that gives the text \"7\".",
   "str(n)",
   "\"7\"",
   "n = 7"
  ]
 },
 "abs": {
  "day": null,
  "q": [
   "Given a = 3 and b = 10, write an expression for the difference that is never negative.",
   "abs(a - b)",
   "7",
   "a = 3\nb = 10"
  ]
 },
 "round": {
  "day": null,
  "q": [
   "Write an expression that rounds 2.71828 to 3 decimal places.",
   "round(2.71828, 3)",
   "2.718"
  ]
 },
 "sum": {
  "day": 16,
  "q": [
   "Given scores = [70, 80, 90], write an expression for the total.",
   "sum(scores)",
   "240",
   "scores = [70, 80, 90]"
  ]
 },
 "max": {
  "day": 16,
  "q": [
   "Given nums = [4, 11, 7], write an expression for the largest number.",
   "max(nums)",
   "11",
   "nums = [4, 11, 7]"
  ]
 },
 "min": {
  "day": 16,
  "q": [
   "Given nums = [4, 11, 7], write an expression for the smallest number.",
   "min(nums)",
   "4",
   "nums = [4, 11, 7]"
  ]
 },
 "len": {
  "day": 14,
  "q": [
   "Given word = \"banana\", write an expression for its length.",
   "len(word)",
   "6",
   "word = \"banana\""
  ]
 },
 "range": {
  "day": 10,
  "q": [
   "Write a range that gives 0, 2, 4, 6.",
   "range(0, 8, 2)",
   "range(0, 8, 2)"
  ]
 },
 "sorted": {
  "day": 16,
  "q": [
   "Given nums = [3, 1, 2], write an expression that gives the numbers from largest to smallest.",
   "sorted(nums, reverse=True)",
   "[3, 2, 1]",
   "nums = [3, 1, 2]"
  ]
 },
 "enumerate": {
  "day": 40,
  "q": [
   "Write the for line that gives index i and item x from items using enumerate.",
   "for i, x in enumerate(items):",
   "skip"
  ]
 },
 "zip": {
  "day": 40,
  "q": [
   "Given a = [1, 2] and b = [\"x\", \"y\"], write an expression that makes a list of pairs using zip.",
   "list(zip(a, b))",
   "[(1, 'x'), (2, 'y')]",
   "a = [1, 2]\nb = [\"x\", \"y\"]"
  ]
 },
 "any": {
  "day": 40,
  "q": [
   "Given flags = [False, False, True], write an expression that is True if at least one flag is True.",
   "any(flags)",
   "True",
   "flags = [False, False, True]"
  ]
 },
 "all": {
  "day": 40,
  "q": [
   "Given flags = [True, True, False], write an expression that is True only if every flag is True.",
   "all(flags)",
   "False",
   "flags = [True, True, False]"
  ]
 }
}
