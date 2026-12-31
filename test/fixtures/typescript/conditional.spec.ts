import { expect } from 'chai'
import { testFixture } from '../Fixture.js'
import { parse } from '../../../src/index.js'

describe('typescript conditional', () => {
  describe('should parse a conditional', () => {
    testFixture({
      input: 'A extends B ? C : D',
      modes: ['typescript'],
      expected: {
        type: 'JsdocTypeConditional',
        checksType: {
          type: 'JsdocTypeName',
          value: 'A'
        },
        extendsType: {
          type: 'JsdocTypeName',
          value: 'B'
        },
        trueType: {
          type: 'JsdocTypeName',
          value: 'C'
        },
        falseType: {
          type: 'JsdocTypeName',
          value: 'D'
        }
      }
    })
  })

  describe('should parse a conditional with keyof', () => {
    testFixture({
      input: 'K extends keyof Abc ? Abc[K] : Def',
      modes: ['typescript'],
      expected: {
        type: 'JsdocTypeConditional',
        checksType: {
          type: 'JsdocTypeName',
          value: 'K'
        },
        extendsType: {
          type: 'JsdocTypeKeyof',
          element: {
            type: 'JsdocTypeName',
            value: 'Abc'
          }
        },
        trueType: {
          type: 'JsdocTypeNamePath',
          left: {
            type: 'JsdocTypeName',
            value: 'Abc'
          },
          right: {
            type: 'JsdocTypeProperty',
            value: 'K',
            meta: {
              quote: undefined
            }
          },
          pathType: 'property-brackets'
        },
        falseType: {
          type: 'JsdocTypeName',
          value: 'Def'
        }
      }
    })
  })

  describe('should parse a union in `extends`', () => {
    testFixture({
      input: 'A extends B | C ? D : E',
      modes: ['typescript'],
      expected: {
        type: 'JsdocTypeConditional',
        checksType: {
          type: 'JsdocTypeName',
          value: 'A'
        },
        extendsType: {
          type: 'JsdocTypeUnion',
          elements: [
            {
              type: 'JsdocTypeName',
              value: 'B'
            },
            {
              type: 'JsdocTypeName',
              value: 'C'
            }
          ]
        },
        trueType: {
          type: 'JsdocTypeName',
          value: 'D'
        },
        falseType: {
          type: 'JsdocTypeName',
          value: 'E'
        }
      }
    })
  })

  describe('should parse a union in the checked type and in the false branch', () => {
    testFixture({
      input: 'A | B extends C ? D : E | F',
      modes: ['typescript'],
      expected: {
        type: 'JsdocTypeConditional',
        checksType: {
          type: 'JsdocTypeUnion',
          elements: [
            {
              type: 'JsdocTypeName',
              value: 'A'
            },
            {
              type: 'JsdocTypeName',
              value: 'B'
            }
          ]
        },
        extendsType: {
          type: 'JsdocTypeName',
          value: 'C'
        },
        trueType: {
          type: 'JsdocTypeName',
          value: 'D'
        },
        falseType: {
          type: 'JsdocTypeUnion',
          elements: [
            {
              type: 'JsdocTypeName',
              value: 'E'
            },
            {
              type: 'JsdocTypeName',
              value: 'F'
            }
          ]
        }
      }
    })
  })

  describe('should parse a conditional in the false branch', () => {
    testFixture({
      input: 'A extends B ? C : D extends E ? F : G',
      modes: ['typescript'],
      expected: {
        type: 'JsdocTypeConditional',
        checksType: {
          type: 'JsdocTypeName',
          value: 'A'
        },
        extendsType: {
          type: 'JsdocTypeName',
          value: 'B'
        },
        trueType: {
          type: 'JsdocTypeName',
          value: 'C'
        },
        falseType: {
          type: 'JsdocTypeConditional',
          checksType: {
            type: 'JsdocTypeName',
            value: 'D'
          },
          extendsType: {
            type: 'JsdocTypeName',
            value: 'E'
          },
          trueType: {
            type: 'JsdocTypeName',
            value: 'F'
          },
          falseType: {
            type: 'JsdocTypeName',
            value: 'G'
          }
        }
      }
    })
  })

  describe('should parse an optional mapped type in `extends`', () => {
    testFixture({
      input: 'A extends {[K in B]?: C} ? D : E',
      modes: ['typescript'],
      expected: {
        type: 'JsdocTypeConditional',
        checksType: {
          type: 'JsdocTypeName',
          value: 'A'
        },
        extendsType: {
          type: 'JsdocTypeObject',
          meta: {
            separator: 'comma'
          },
          elements: [
            {
              type: 'JsdocTypeObjectField',
              key: {
                type: 'JsdocTypeMappedType',
                key: 'K',
                right: {
                  type: 'JsdocTypeName',
                  value: 'B'
                }
              },
              right: {
                type: 'JsdocTypeName',
                value: 'C'
              },
              optional: true,
              readonly: false,
              meta: {
                quote: undefined
              }
            }
          ]
        },
        trueType: {
          type: 'JsdocTypeName',
          value: 'D'
        },
        falseType: {
          type: 'JsdocTypeName',
          value: 'E'
        }
      }
    })
  })

  describe('should support `infer` within a conditional', () => {
    testFixture({
      input: 'A extends B<infer b> ? b : C',
      modes: ['typescript'],
      expected: {
        type: 'JsdocTypeConditional',
        checksType: {
          type: 'JsdocTypeName',
          value: 'A'
        },
        extendsType: {
          type: 'JsdocTypeGeneric',
          left: {
            type: 'JsdocTypeName',
            value: 'B'
          },
          elements: [
            {
              type: 'JsdocTypeInfer',
              element: {
                type: 'JsdocTypeName',
                value: 'b'
              }
            }
          ],
          meta: {
            brackets: 'angle',
            dot: false
          }
        },
        trueType: {
          type: 'JsdocTypeName',
          value: 'b'
        },
        falseType: {
          type: 'JsdocTypeName',
          value: 'C'
        }
      }
    })
  })

  describe('should support `infer` in a non-initial generic parameter', () => {
    testFixture({
      input: 'T extends Map<any, infer V> ? V : never',
      modes: ['typescript'],
      expected: {
        type: 'JsdocTypeConditional',
        checksType: { type: 'JsdocTypeName', value: 'T' },
        extendsType: {
          type: 'JsdocTypeGeneric',
          left: { type: 'JsdocTypeName', value: 'Map' },
          elements: [
            { type: 'JsdocTypeName', value: 'any' },
            { type: 'JsdocTypeInfer', element: { type: 'JsdocTypeName', value: 'V' } }
          ],
          meta: { brackets: 'angle', dot: false }
        },
        trueType: { type: 'JsdocTypeName', value: 'V' },
        falseType: { type: 'JsdocTypeName', value: 'never' }
      }
    })
  })

  it('should parse an intersection in a nested conditional true branch', () => {
    const result = parse(`A extends {$custom: infer C}
      ? (C extends object
        ? Omit<A, '$custom'> & {$custom?: C & ThisType<E & C>}
        : A)
      : A`, 'typescript')

    expect(result).to.have.nested.property(
      'trueType.element.trueType.type',
      'JsdocTypeIntersection'
    )
  })

  describe('should parse nested indexed access in the true branch', () => {
    testFixture({
      input: 'T extends [keyof HTMLElementTagNameMap, any?, any?, any?] ? HTMLElementTagNameMap[T[0]] : JamilihReturn',
      modes: ['typescript'],
      expected: {
        type: 'JsdocTypeConditional',
        checksType: {
          type: 'JsdocTypeName',
          value: 'T'
        },
        extendsType: {
          type: 'JsdocTypeTuple',
          elements: [
            {
              type: 'JsdocTypeKeyof',
              element: {
                type: 'JsdocTypeName',
                value: 'HTMLElementTagNameMap'
              }
            },
            {
              type: 'JsdocTypeNullable',
              element: {
                type: 'JsdocTypeName',
                value: 'any'
              },
              meta: {
                position: 'suffix'
              }
            },
            {
              type: 'JsdocTypeNullable',
              element: {
                type: 'JsdocTypeName',
                value: 'any'
              },
              meta: {
                position: 'suffix'
              }
            },
            {
              type: 'JsdocTypeNullable',
              element: {
                type: 'JsdocTypeName',
                value: 'any'
              },
              meta: {
                position: 'suffix'
              }
            }
          ]
        },
        trueType: {
          type: 'JsdocTypeNamePath',
          left: {
            type: 'JsdocTypeName',
            value: 'HTMLElementTagNameMap'
          },
          right: {
            type: 'JsdocTypeIndexedAccessIndex',
            right: {
              type: 'JsdocTypeNamePath',
              left: {
                type: 'JsdocTypeName',
                value: 'T'
              },
              right: {
                type: 'JsdocTypeProperty',
                value: '0',
                meta: {
                  quote: undefined
                }
              },
              pathType: 'property-brackets'
            }
          },
          pathType: 'property-brackets'
        },
        falseType: {
          type: 'JsdocTypeName',
          value: 'JamilihReturn'
        }
      }
    })
  })

  describe('should parse a conditional with an arrow function in `extends`', () => {
    testFixture({
      input: 'A extends () => string ? X : Y',
      modes: ['typescript'],
      expected: {
        type: 'JsdocTypeConditional',
        checksType: {
          type: 'JsdocTypeName',
          value: 'A'
        },
        extendsType: {
          type: 'JsdocTypeFunction',
          parameters: [],
          arrow: true,
          constructor: false,
          parenthesis: true,
          returnType: {
            type: 'JsdocTypeName',
            value: 'string'
          }
        },
        trueType: {
          type: 'JsdocTypeName',
          value: 'X'
        },
        falseType: {
          type: 'JsdocTypeName',
          value: 'Y'
        }
      }
    })
  })

  describe('should parse a conditional with an inferred type predicate in `extends`', () => {
    testFixture({
      input: 'A extends (x: any) => x is infer T ? T : B',
      modes: ['typescript'],
      expected: {
        type: 'JsdocTypeConditional',
        checksType: {
          type: 'JsdocTypeName',
          value: 'A'
        },
        extendsType: {
          type: 'JsdocTypeFunction',
          parameters: [
            {
              type: 'JsdocTypeKeyValue',
              key: 'x',
              right: {
                type: 'JsdocTypeName',
                value: 'any'
              },
              optional: false,
              variadic: false
            }
          ],
          arrow: true,
          constructor: false,
          parenthesis: true,
          returnType: {
            type: 'JsdocTypePredicate',
            left: {
              type: 'JsdocTypeName',
              value: 'x'
            },
            right: {
              type: 'JsdocTypeInfer',
              element: {
                type: 'JsdocTypeName',
                value: 'T'
              }
            }
          }
        },
        trueType: {
          type: 'JsdocTypeName',
          value: 'T'
        },
        falseType: {
          type: 'JsdocTypeName',
          value: 'B'
        }
      }
    })
  })

  describe('should still allow a nullable suffix nested within `extends`', () => {
    it('parses a nullable inside a generic', () => {
      const result = parse('A extends Array<string?> ? X : Y', 'typescript')
      expect(result).to.deep.include({ type: 'JsdocTypeConditional' })
      expect(JSON.stringify(result)).to.include('JsdocTypeNullable')
    })
  })

  describe('should keep optional markers working in `extends`', () => {
    it('parses an optional param and a nested conditional', () => {
      const result = parse('A extends (x?: string) => void ? X : Y', 'typescript')
      expect(JSON.stringify(result)).to.not.include('JsdocTypeNullable')
      const nested = parse('A extends (B extends () => C ? D : E) ? X : Y', 'typescript')
      expect(JSON.stringify(nested)).to.not.include('JsdocTypeNullable')
    })
  })

  describe('should throw with bad `infer` within a conditional', () => {
    it('throws the TypeScript-specific error', () => {
      expect(() => {
        parse('A extends B<infer 5> ? b : C', 'typescript')
      }).to.throw(
        "Unexpected type: 'JsdocTypeNumber'. Message: A typescript infer always has to have a name."
      )
    })

    testFixture({
      input: 'A extends B<infer 5> ? b : C',
      modes: [],
      expected: {
        type: 'JsdocTypeConditional',
        checksType: {
          type: 'JsdocTypeName',
          value: 'A'
        },
        extendsType: {
          type: 'JsdocTypeGeneric',
          left: {
            type: 'JsdocTypeName',
            value: 'B'
          },
          elements: [
            {
              type: 'JsdocTypeInfer',
              element: {
                type: 'JsdocTypeName',
                value: 'b'
              }
            }
          ],
          meta: {
            brackets: 'angle',
            dot: false
          }
        },
        trueType: {
          type: 'JsdocTypeName',
          value: 'b'
        },
        falseType: {
          type: 'JsdocTypeName',
          value: 'C'
        }
      }
    })
  })
})
