import { composeParslet } from './Parslet.js'
import { Precedence } from '../Precedence.js'
// import { UnexpectedTypeError } from '../errors.js'
import { assertRootResult } from '../assertTypes.js'

export const conditionalParslet = composeParslet({
  name: 'conditionalParslet',
  precedence: Precedence.INFIX,
  accept: type => type === 'extends',
  parseInfix: (parser, left) => {
    parser.consume('extends')

    const { conditionalExtendsDepth } = parser
    parser.conditionalExtendsDepth = parser.bracketDepth
    let extendsType
    try {
      extendsType = assertRootResult(parser.parseType(Precedence.KEY_OF_TYPE_OF))
    } finally {
      parser.conditionalExtendsDepth = conditionalExtendsDepth
    }

    parser.consume('?')

    const trueType = parser.parseType(Precedence.KEY_VALUE)

    parser.consume(':')

    return {
      type: 'JsdocTypeConditional',
      checksType: assertRootResult(left),
      extendsType,
      trueType,
      falseType: parser.parseType(Precedence.INFIX)
    }
  }
})
