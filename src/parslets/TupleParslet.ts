import { assertPlainKeyValueResult, assertRootResult } from '../assertTypes.js'
import { composeParslet, type ParsletFunction } from './Parslet.js'
import { Precedence } from '../Precedence.js'
import type { TupleResult } from '../result/RootResult.js'
import type { IntermediateResult } from '../result/IntermediateResult.js'

export function createTupleParslet ({ allowQuestionMark }: {
  allowQuestionMark: boolean
}): ParsletFunction {
  return composeParslet({
    name: 'tupleParslet',
    accept: type => type === '[',
    parsePrefix: parser => {
      parser.consume('[')
      const result: TupleResult = {
        type: 'JsdocTypeTuple',
        elements: []
      }

      if (parser.consume(']')) {
        return result
      }

      // As with objects, a line break before any element (or before the
      //   closing bracket) means that each element is on a line of its own
      const first = parser.lexer.current
      let indent = first.startOfLine ? first.indent : undefined

      const typeList = parser.parseIntermediateType(Precedence.ALL)
      if (typeList.type === 'JsdocTypeParameterList') {
        indent ??= typeList.meta?.indent
        if (typeList.elements[0].type === 'JsdocTypeKeyValue') {
          result.elements = typeList.elements.map(assertPlainKeyValueResult)
        } else {
          result.elements = typeList.elements.map(assertRootResult)
        }
      } else {
        if (typeList.type === 'JsdocTypeKeyValue') {
          result.elements = [assertPlainKeyValueResult(typeList)]
        } else {
          result.elements = [assertRootResult(typeList)]
        }
      }

      const trailingComma = parser.lexer.previous?.type === ','
      const closing = parser.lexer.current

      if (!parser.consume(']')) {
        throw new Error('Unterminated \'[\'')
      }

      if (indent !== undefined || closing.startOfLine) {
        // The indent of the elements is relative to the line the tuple is
        //   on, which the closing bracket (when on a line of its own) shows
        const base = closing.indent ?? ''
        // Two spaces when no element is on a line of its own (as objects get)
        const elementIndent = indent === undefined
          ? '  '
          : indent.startsWith(base) ? indent.slice(base.length) : indent
        result.meta = {
          elementSpacing: ' ',
          separator: 'comma-and-linebreak',
          elementIndent
        }
        if (trailingComma) {
          result.meta.trailingPunctuation = true
        }
      }

      if (!allowQuestionMark && result.elements.some((e: IntermediateResult) => e.type === 'JsdocTypeUnknown')) {
        throw new Error('Question mark in tuple not allowed')
      }

      return result
    }
  })
}
