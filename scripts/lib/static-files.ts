const STATIC_FILE_CALL = /staticFile\(\s*(['"])(.+?)\1\s*\)/g

/** ソースコード中の staticFile('...') が指すファイルを、public/ からの相対パスで返す。 */
export const findStaticFiles = (source: string): readonly string[] =>
  Array.from(source.matchAll(STATIC_FILE_CALL), ([, , path]) =>
    path.replace(/^\//, ''),
  )
