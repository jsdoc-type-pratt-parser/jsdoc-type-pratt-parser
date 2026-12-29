import { composeParslet } from './Parslet.js'
import { Precedence } from '../Precedence.js'
import { UnexpectedTypeError } from '../errors.js'
import { assertRootResult } from '../assertTypes.js'
import type { InferResult } from '../result/RootResult.js'

export const inferParslet = composeParslet({
  name: 'inferParslet',
  accept: type => type === 'infer',
  parsePrefix: parser => {
    parser.consume('infer')

    const element = parser.parseIntermediateType(Precedence.NULLABLE)
    /* c8 ignore next 3 -- c8 does not mark the exercised throw as covered */
    if (element.type !== 'JsdocTypeName') {
      throw new UnexpectedTypeError(element, 'A typescript infer always has to have a name.')
    }

    const result: InferResult = {
      type: 'JsdocTypeInfer',
      element
    }

    if (parser.consume('extends')) {
      result.constraint = assertRootResult(parser.parseType(Precedence.KEY_OF_TYPE_OF))
    }

    return result
  }
})
