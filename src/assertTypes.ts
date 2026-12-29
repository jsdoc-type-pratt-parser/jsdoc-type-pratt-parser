import type { IndexSignatureResult, KeyValueResult, MappedTypeResult } from './result/NonRootResult.js'
import { UnexpectedTypeError } from './errors.js'
import type { NameResult, NumberResult, RootResult, VariadicResult, TupleResult, GenericResult } from './result/RootResult.js'
import type { IntermediateResult } from './result/IntermediateResult.js'
import {
  reservedWords, futureReservedWords, strictModeNonIdentifiers,
  reservedWordsAsRootTSTypes
} from './lexer/Token.js'
import type { Parser } from './Parser.js'

export function assertResultIsNotReservedWord <T extends RootResult|IntermediateResult> (
  parser: Parser, result: T
): T {
  let text: string;
  if (result.type === 'JsdocTypeName') {
    text = result.value
  } else if (result.type === 'JsdocTypeParenthesis') {
    let res: IntermediateResult = result
    while (res.type === 'JsdocTypeParenthesis') {
      res = res.element
    }

    if (res.type === 'JsdocTypeName') {
      text = res.value
    } else {
      return result
    }
  } else {
    return result
  }


  if (reservedWords.always.includes(text) && !reservedWordsAsRootTSTypes.includes(text) &&
    (text !== 'this' || parser.classContext !== true)) {
    throw new Error(`Unexpected reserved keyword "${text}"`)
  }
  if (futureReservedWords.always.includes(text)) {
    throw new Error(`Unexpected future reserved keyword "${text}"`)
  }

  if ((parser.module !== undefined && parser.module) ||
    (parser.strictMode !== undefined && parser.strictMode)
  ) {
    if (reservedWords.strictMode.includes(text)) {
      throw new Error(`Unexpected reserved keyword "${text}" for strict mode`)
    }
    if (futureReservedWords.strictMode.includes(text)) {
      throw new Error(`Unexpected future reserved keyword "${text}" for strict mode`)
    }
    if (strictModeNonIdentifiers.includes(text)) {
      throw new Error(`The item "${text}" is not an identifier in strict mode`);
    }
  }
  if ((parser.module !== undefined && parser.module) ||
    (parser.asyncFunctionBody !== undefined && parser.asyncFunctionBody)
  ) {
    if (reservedWords.moduleOrAsyncFunctionBodies.includes(text)) {
      throw new Error(`Unexpected reserved keyword "${text}" for modules or async function bodies`)
    }
  }

  return result
}

function isRootResult (result: IntermediateResult): result is RootResult {
  return !(
    result.type === 'JsdocTypeKeyValue' || result.type === 'JsdocTypeParameterList' ||
    result.type === 'JsdocTypeProperty' || result.type === 'JsdocTypeReadonlyProperty' ||
    result.type === 'JsdocTypeObjectField' || result.type === 'JsdocTypeJsdocObjectField' ||
    result.type === 'JsdocTypeIndexSignature' || result.type === 'JsdocTypeMappedType' ||
    result.type === 'JsdocTypeTypeParameter' || result.type === 'JsdocTypeCallSignature' ||
    result.type === 'JsdocTypeConstructorSignature' || result.type === 'JsdocTypeMethodSignature' ||
    result.type === 'JsdocTypeIndexedAccessIndex' || result.type === 'JsdocTypeComputedProperty' ||
    result.type === 'JsdocTypeComputedMethod'
  )
}

/**
 * Throws an error if the provided result is not a {@link RootResult}
 */
export function assertRootResult (result?: IntermediateResult): RootResult {
  if (result === undefined) {
    throw new Error('Unexpected undefined')
  }
  if (!isRootResult(result)) {
    throw new UnexpectedTypeError(result, 'Expected a standalone type expression.')
  }
  return result
}

export function assertPlainKeyValueOrRootResult (result: IntermediateResult): KeyValueResult | RootResult {
  if (result.type === 'JsdocTypeKeyValue' || isRootResult(result)) {
    return result
  }
  throw new UnexpectedTypeError(result, 'Expected a key-value pair or a standalone type expression.')
}

export function assertPlainKeyValueOrNameResult (result: IntermediateResult): KeyValueResult | NameResult {
  if (result.type === 'JsdocTypeName' || result.type === 'JsdocTypeKeyValue') {
    return result
  }
  throw new UnexpectedTypeError(result, 'Expected a name or a key-value pair.')
}

export function assertPlainKeyValueResult (result: IntermediateResult): KeyValueResult {
  if (result.type !== 'JsdocTypeKeyValue') {
    throw new UnexpectedTypeError(result, 'Expected a key-value pair.')
  }
  return result
}

export function assertNumberOrVariadicNameResult (result: IntermediateResult): NumberResult | NameResult | VariadicResult<NameResult> {
  if (result.type === 'JsdocTypeVariadic') {
    if (result.element?.type === 'JsdocTypeName') {
      return result as VariadicResult<NameResult>
    }
    throw new UnexpectedTypeError(result, 'Expected a variadic with a name as its element.')
  }
  if (result.type !== 'JsdocTypeNumber' && result.type !== 'JsdocTypeName') {
    throw new UnexpectedTypeError(result, 'Expected a number, a name, or a variadic with a name as its element.')
  }
  return result
}

export function assertArrayOrTupleResult (result: IntermediateResult): TupleResult | GenericResult {
  if (result.type === 'JsdocTypeTuple') {
    return result
  }

  if (result.type === 'JsdocTypeGeneric' && result.meta.brackets === 'square') {
    return result
  }

  throw new UnexpectedTypeError(result, 'Expected a tuple or an array written with square brackets.')
}

export function isSquaredProperty (result: IntermediateResult): result is IndexSignatureResult | MappedTypeResult {
  return result.type === 'JsdocTypeIndexSignature' || result.type === 'JsdocTypeMappedType'
}
