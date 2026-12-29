import { expect } from 'chai'
import { assertRootResult, assertPlainKeyValueOrRootResult, assertNumberOrVariadicNameResult, assertPlainKeyValueResult } from '../src/assertTypes.js'
import type { NonRootResult } from '../src/index.js'

describe('assertTypes', () => {
  it('reports both allowed alternatives for a parameter that may also be a standalone type', () => {
    expect(() => assertPlainKeyValueOrRootResult({
      type: 'JsdocTypeProperty', value: 'x', meta: { quote: undefined }
    })).to.throw("Unexpected type: 'JsdocTypeProperty'. Message: Expected a key-value pair or a standalone type expression.")
  })

  it('should see `assertRootResult` throw with an undefined result', () => {
    expect(() => {
      assertRootResult(undefined)
    }).to.throw('Unexpected undefined')
  })

  it('should see `assertPlainKeyValueResult` throw with a left side `JsdocTypeKeyValue` expression ``', () => {
    const objectWithKeyValue: NonRootResult = {
      type: 'JsdocTypeJsdocObjectField',
      left: {
        type: 'JsdocTypeGeneric',
        left: {
          type: 'JsdocTypeName',
          value: 'Array'
        },
        elements: [
          {
            type: 'JsdocTypeName',
            value: 'string'
          }
        ],
        meta: {
          brackets: 'angle',
          dot: true
        }
      },
      right: {
        type: 'JsdocTypeName',
        value: 'number'
      }
    }
    expect(() => {
      assertPlainKeyValueResult(objectWithKeyValue)
    }).to.throw('Unexpected type: \'JsdocTypeJsdocObjectField\'.')
  })

  it('should see `assertNumberOrVariadicNameResult` throw with a non-name `JsdocTypeVariadic`', () => {
    expect(() => {
      assertNumberOrVariadicNameResult({
        type: 'JsdocTypeVariadic',
        element: {
          type: 'JsdocTypeGeneric',
          left: {
            type: 'JsdocTypeName',
            value: 'Array'
          },
          elements: [
            {
              type: 'JsdocTypeName',
              value: 'abc'
            }
          ],
          meta: {
            brackets: 'angle',
            dot: false
          }
        },
        meta: {
          position: 'prefix',
          squareBrackets: false
        }
      })
    }).to.throw("Unexpected type: 'JsdocTypeVariadic'. Message: Expected a variadic with a name as its element.")
  })

  it('should see `assertNumberOrVariadicNameResult` throw with empty variadic', () => {
    expect(() => {
      assertNumberOrVariadicNameResult({
        type: 'JsdocTypeVariadic',
        meta: {
          position: undefined,
          squareBrackets: false
        }
      })
    }).to.throw("Unexpected type: 'JsdocTypeVariadic'. Message: Expected a variadic with a name as its element.")
  })

  it('should see `assertNumberOrVariadicNameResult` throw with other non-numeric, non-name types', () => {
    expect(() => {
      assertNumberOrVariadicNameResult({
        type: 'JsdocTypeNull'
      })
    }).to.throw("Unexpected type: 'JsdocTypeNull'. Message: Expected a number, a name, or a variadic with a name as its element.")
  })

  it('should see `assertNumberOrVariadicNameResult` throw with bigint literals', () => {
    expect(() => {
      assertNumberOrVariadicNameResult({
        type: 'JsdocTypeBigInt',
        value: '1'
      })
    }).to.throw("Unexpected type: 'JsdocTypeBigInt'.")
  })
})
