import ts from 'typescript'

export type JsxElementInfo = {
  /** 属性の名前と値。値のない属性は undefined になる。 */
  readonly attributes: Readonly<Record<string, ts.Expression | undefined>>
  /** {...props} が付いていて、書かれた属性だけでは決まらない。 */
  readonly hasSpread: boolean
  /** 外側の要素の名前。 */
  readonly ancestors: readonly string[]
}

const parseTsx = (source: string): ts.SourceFile =>
  ts.createSourceFile(
    'source.tsx',
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  )

const unwrap = (
  initializer: ts.JsxAttributeValue | undefined,
): ts.Expression | undefined =>
  initializer && ts.isJsxExpression(initializer)
    ? initializer.expression
    : initializer

const readAttributes = (
  attributes: ts.JsxAttributes,
): JsxElementInfo['attributes'] =>
  Object.fromEntries(
    attributes.properties
      .filter((property) => ts.isJsxAttribute(property))
      .map(({ name, initializer }) => [name.getText(), unwrap(initializer)]),
  )

const readAncestors = (node: ts.Node): readonly string[] => {
  const { parent } = node
  if (!parent) return []
  return [
    ...readAncestors(parent),
    ...(ts.isJsxElement(parent) && parent.openingElement !== node
      ? [parent.openingElement.tagName.getText()]
      : []),
  ]
}

/** TSX のコードから、名前が一致する要素を、書かれた順に返す。 */
export const findElements = (
  source: string,
  tagName: string,
): readonly JsxElementInfo[] => {
  const visit = (node: ts.Node): readonly JsxElementInfo[] => {
    const isTarget =
      (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
      node.tagName.getText() === tagName
    const own = isTarget
      ? [
          {
            attributes: readAttributes(node.attributes),
            hasSpread: node.attributes.properties.some(ts.isJsxSpreadAttribute),
            ancestors: readAncestors(
              ts.isJsxOpeningElement(node) ? node.parent : node,
            ),
          },
        ]
      : []
    return [...own, ...node.getChildren().flatMap(visit)]
  }
  return visit(parseTsx(source))
}

/** 直接書かれた文字列を読む。それ以外は null。 */
export const readText = (value: ts.Expression | undefined): string | null =>
  value && ts.isStringLiteralLike(value) ? value.text : null

/** staticFile('...') の中身を、public/ からの相対パスで読む。それ以外は null。 */
export const readStaticFile = (value: ts.Node | undefined): string | null =>
  value &&
  ts.isCallExpression(value) &&
  value.expression.getText() === 'staticFile'
    ? (readText(value.arguments[0])?.replace(/^\//, '') ?? null)
    : null

/** コードの中の staticFile('...') が指すファイル。コメントの中は数えない。 */
export const findStaticFiles = (source: string): readonly string[] => {
  const visit = (node: ts.Node): readonly string[] => {
    const file = readStaticFile(node)
    return [
      ...(file === null ? [] : [file]),
      ...node.getChildren().flatMap(visit),
    ]
  }
  return visit(parseTsx(source))
}

const operate = (
  operator: ts.SyntaxKind,
  left: number,
  right: number,
): number | null => {
  switch (operator) {
    case ts.SyntaxKind.PlusToken:
      return left + right
    case ts.SyntaxKind.MinusToken:
      return left - right
    case ts.SyntaxKind.AsteriskToken:
      return left * right
    case ts.SyntaxKind.SlashToken:
      return left / right
    default:
      return null
  }
}

/** 数字と fps だけの四則演算を計算する。ほかの変数が入っていれば null。 */
export const readFrames = (
  value: ts.Expression | undefined,
  fps: number,
): number | null => {
  if (!value) return null
  if (ts.isNumericLiteral(value)) return Number(value.text)
  if (ts.isIdentifier(value)) return value.text === 'fps' ? fps : null
  if (ts.isParenthesizedExpression(value)) {
    return readFrames(value.expression, fps)
  }
  if (
    ts.isPrefixUnaryExpression(value) &&
    value.operator === ts.SyntaxKind.MinusToken
  ) {
    const operand = readFrames(value.operand, fps)
    return operand === null ? null : -operand
  }
  if (!ts.isBinaryExpression(value)) return null

  const left = readFrames(value.left, fps)
  const right = readFrames(value.right, fps)
  return left === null || right === null
    ? null
    : operate(value.operatorToken.kind, left, right)
}
