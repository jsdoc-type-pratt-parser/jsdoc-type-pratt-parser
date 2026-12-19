import type { KeyValueResult, NonRootResult } from './NonRootResult.js'
import type { RootResult, BaseNode } from './RootResult.js'

export type IntermediateResult = NonRootResult | ParameterList | ReadonlyProperty

export interface ParameterList extends BaseNode {
  type: 'JsdocTypeParameterList'
  elements: Array<KeyValueResult | RootResult>
  /**
   * Set when an element after the first one is on a line of its own, with
   * the indent of the first such element
   */
  meta?: {
    indent: string
  }
}

export interface ReadonlyProperty extends BaseNode {
  type: 'JsdocTypeReadonlyProperty'
  element: IntermediateResult
}
