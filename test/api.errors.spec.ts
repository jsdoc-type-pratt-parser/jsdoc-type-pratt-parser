import { expect } from 'chai'

import { parse } from '../src/parse.js'
import { UnexpectedTypeError } from '../src/errors.js'
import { getParameters } from '../src/parslets/FunctionParslet.js'
import { createNamePathParslet } from '../src/parslets/NamePathParslet.js'
import { pathGrammar } from '../src/grammars/pathGrammar.js'
import { Parser } from '../src/Parser.js'
import { createSpecialNamePathParslet } from '../src/parslets/SpecialNamePathParslet.js'
import { createNameParslet } from '../src/parslets/NameParslet.js'
import { specialTypesParslet } from '../src/parslets/SpecialTypesParslet.js'
import { Lexer } from '../src/lexer/Lexer.js'
import { rules } from '../src/lexer/LexerRules.js'

describe('API errors', () => {
  describe('expected types in rejection messages', () => {
    for (const [mode, input, found, expected] of [
      ['typescript', 'readonly Array<string>', 'JsdocTypeGeneric', 'Expected a tuple or an array written with square brackets.'],
      ['typescript', '{<123>(): string}', 'JsdocTypeNumber', 'Expected a type parameter name.'],
      ['typescript', '<123>(a: string) => string', 'JsdocTypeNumber', 'Expected a type parameter name.'],
      ['typescript', '{[key]<123>(): string}', 'JsdocTypeNumber', 'Expected a type parameter name.'],
      ['typescript', 'Foo[1n]', 'JsdocTypeBigInt', 'Use a string or number literal instead of a bigint index.'],
      ['typescript', '(1) => string', 'JsdocTypeNumber', 'Expected a name or a key-value pair.'],
      ['typescript', '1: T', 'JsdocTypeNumber', 'Expected a name before the colon.'],
      ['typescript', '{f(1: T): T}', 'JsdocTypeNumber', 'Expected a name or a parameter list before the colon.'],
      ['typescript', '{readonly string??: string}', 'JsdocTypeNullable', 'Expected a name, a number, a quoted string, an index signature, or a mapped type as the object key.'],
      ['closure', '{1?: string}', 'JsdocTypeNullable', 'Expected a name, a number, or a quoted string as the object key.'],
      ['jsdoc', '(foo, bar)', 'JsdocTypeParameterList', 'Expected a standalone type expression.']
    ] as const) {
      it(`explains what is accepted instead in ${mode}: ${input}`, () => {
        expect(() => parse(input, mode)).to.throw(
          UnexpectedTypeError, `Unexpected type: '${found}'. Message: ${expected}`
        )
      })
    }
  })

  describe('`getParameters`', () => {
    it('gets error if type does not match', () => {
      expect(() => {
        getParameters({
          type: 'JsdocTypeProperty',
          value: 'test',
          meta: {
            quote: undefined
          }
        })
      }).to.throw("Unexpected type: 'JsdocTypeProperty'. Message: Expected a parameter list or a parenthesized parameter.")
    })
  })

  describe('`NamePathParslet`', () => {
    it('Throws with non-`event` type `JsdocTypeSpecialNamePath` ', () => {
      expect(() => {
        const namePathGrammar = [
          // Ensure this gets preference over name
          createSpecialNamePathParslet({
            allowedTypes: ['module'],

            // Exclude its `createSpecialNamePathParslet` to behave like
            //    `basePathGrammar` in the `pathGrammar` file
            pathGrammar: pathGrammar.filter(p => p.name !== 'specialNamePathParslet')
          }),

          // Exclude SpecialNamePath for which we already added our own
          //   replacement above
          ...pathGrammar.filter(p => p.name !== 'specialNamePathParslet')
        ]

        const namePathParslet = createNamePathParslet({
          allowSquareBracketsOnAnyType: false,
          allowJsdocNamePaths: true,

          // Exclude name parslet
          pathGrammar: namePathGrammar
        })
        const parser = new Parser(
          [
            // These are all we need here
            namePathParslet,
            createNameParslet({
              allowedAdditionalTokens: []
            })
          ],
          Lexer.create(rules, 'aaa.module:bbb')
        )

        parser.parse()
      }).to.throw("Unexpected type: 'JsdocTypeSpecialNamePath'. Message: Type 'JsdocTypeSpecialNamePath' is only allowed with specialType 'event'")
    })

    it('Throws with non-expected inner type toward building `JsdocTypeSpecialNamePath` ', () => {
      expect(() => {
        const namePathGrammar = [
          // Ensure this gets preference over name (for `null`)
          specialTypesParslet,

          // Exclude SpecialNamePath for which we already added our own
          //   replacement above
          ...pathGrammar.filter(p => p.name !== 'specialNamePathParslet')
        ]

        const namePathParslet = createNamePathParslet({
          allowSquareBracketsOnAnyType: false,
          allowJsdocNamePaths: true,

          // Exclude name parslet
          pathGrammar: namePathGrammar
        })
        const parser = new Parser(
          [
            // These are all we need here
            namePathParslet,
            createNameParslet({
              allowedAdditionalTokens: []
            })
          ],
          Lexer.create(rules, 'aaa.null')
        )
        parser.parse()
      }).to.throw("Unexpected type: 'JsdocTypeNull'. Message: Expected 'JsdocTypeName', 'JsdocTypeNumber', 'JsdocTypeStringValue' or 'JsdocTypeSpecialNamePath")
    })

    it('Throws with bigint path component', () => {
      expect(() => {
        const namePathParslet = createNamePathParslet({
          allowSquareBracketsOnAnyType: false,
          allowJsdocNamePaths: true,
          pathGrammar
        })
        const parser = new Parser(
          [
            namePathParslet,
            createNameParslet({
              allowedAdditionalTokens: []
            })
          ],
          Lexer.create(rules, 'aaa.1n')
        )

        parser.parse()
      }).to.throw("Unexpected type: 'JsdocTypeBigInt'. Message: Expected 'JsdocTypeName', 'JsdocTypeNumber', 'JsdocTypeStringValue' or 'JsdocTypeSpecialNamePath'")
    })
  })
})
