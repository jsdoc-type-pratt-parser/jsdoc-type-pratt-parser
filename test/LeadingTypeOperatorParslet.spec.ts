import { expect } from 'chai'
import { parse } from '../src/parse.js'

describe('leading TypeScript union and intersection operators', () => {
  for (const [input, equivalent] of [
    ['| "a" | "b"', '"a" | "b"'],
    ['& A & B', 'A & B'],
    ['| A & B | C', 'A & B | C'],
    ['A | & B & C', 'A | B & C'],
    ['& A & B | C', 'A & B | C'],
    ['Array<& A & B>', 'Array<A & B>'],
    ['() => | A | B', '() => A | B']
  ]) {
    it(`parses ${input}`, () => {
      expect(parse(input, 'typescript')).to.deep.equal(parse(equivalent, 'typescript'))
    })
  }

  it('includes the leading operator in the range of the union only', () => {
    expect(parse('|A|B', 'typescript', { range: true })).to.deep.equal({
      type: 'JsdocTypeUnion',
      range: [0, 4],
      elements: [
        { type: 'JsdocTypeName', value: 'A', range: [1, 2] },
        { type: 'JsdocTypeName', value: 'B', range: [3, 4] }
      ]
    })
  })

  it('does not allow missing operands or a leading union under keyof', () => {
    for (const input of ['|', '&', 'A | | B', 'A & & B', 'A & | B', '| A |', 'keyof | A | B', '| continue | B']) {
      expect(() => parse(input, 'typescript'), input).to.throw()
    }
  })

  it('leaves JSDoc and Closure parsing unchanged', () => {
    expect(() => parse('| A | B', 'jsdoc')).to.throw()
    expect(() => parse('| A | B', 'closure')).to.throw()
  })
})
