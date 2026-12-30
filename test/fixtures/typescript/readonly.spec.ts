import { testFixture } from '../Fixture.js'

describe('typescript readonly tests', () => {
  describe('should not parse readonly in front of a name', () => {
    testFixture({
      input: 'readonly x',
      modes: []
    })
  })

  describe('should parse readonly property', () => {
    testFixture({
      input: '{ readonly x: number }',
      stringified: '{readonly x: number}',
      modes: ['typescript'],
      expected: {
        type: 'JsdocTypeObject',
        meta: {
          separator: 'comma'
        },
        elements: [
          {
            type: 'JsdocTypeObjectField',
            key: 'x',
            readonly: true,
            optional: false,
            right: {
              type: 'JsdocTypeName',
              value: 'number'
            },
            meta: {
              quote: undefined
            }
          }
        ]
      }
    })
  })

  describe('optional readonly property', () => {
    testFixture({
      input: '{readonly foo?: string}',
      modes: ['typescript'],
      expected: {
        type: 'JsdocTypeObject',
        meta: {
          separator: 'comma'
        },
        elements: [
          {
            type: 'JsdocTypeObjectField',
            key: 'foo',
            right: {
              type: 'JsdocTypeName',
              value: 'string'
            },
            optional: true,
            readonly: true,
            meta: {
              quote: undefined
            }
          }
        ]
      }
    })
  })

  describe('optional readonly property with a quoted name', () => {
    testFixture({
      input: '{readonly "foo-bar"?: string}',
      modes: ['typescript'],
      expected: {
        type: 'JsdocTypeObject',
        meta: {
          separator: 'comma'
        },
        elements: [
          {
            type: 'JsdocTypeObjectField',
            key: 'foo-bar',
            right: {
              type: 'JsdocTypeName',
              value: 'string'
            },
            optional: true,
            readonly: true,
            meta: {
              quote: 'double'
            }
          }
        ]
      }
    })
  })
})
