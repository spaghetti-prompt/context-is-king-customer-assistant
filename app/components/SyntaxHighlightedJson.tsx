export function SyntaxHighlightedJson({ data }: { data: object }) {
  const jsonString = JSON.stringify(data, null, 2)

  const highlighted = jsonString.split('\n').map((line, lineIndex) => {
    const parts: React.ReactNode[] = []
    let remaining = line
    let keyIndex = 0

    while (remaining.length > 0) {
      const indentMatch = remaining.match(/^(\s+)/)
      if (indentMatch) {
        parts.push(<span key={`${lineIndex}-indent-${keyIndex++}`}>{indentMatch[0]}</span>)
        remaining = remaining.slice(indentMatch[0].length)
        continue
      }

      const keyMatch = remaining.match(/^"([^"]+)"(?=\s*:)/)
      if (keyMatch) {
        parts.push(
          <span key={`${lineIndex}-key-${keyIndex++}`} className='text-orange-300'>
            {`"${keyMatch[1]}"`}
          </span>
        )
        remaining = remaining.slice(keyMatch[0].length)
        continue
      }

      if (remaining.startsWith(':')) {
        parts.push(
          <span key={`${lineIndex}-colon-${keyIndex++}`} className='text-slate-500'>
            :
          </span>
        )
        remaining = remaining.slice(1)
        continue
      }

      const stringMatch = remaining.match(/^(\s*)"([^"]*)"/)
      if (stringMatch) {
        parts.push(<span key={`${lineIndex}-space-${keyIndex++}`}>{stringMatch[1]}</span>)
        parts.push(
          <span key={`${lineIndex}-string-${keyIndex++}`} className='text-emerald-300'>
            {`"${stringMatch[2]}"`}
          </span>
        )
        remaining = remaining.slice(stringMatch[0].length)
        continue
      }

      const numberMatch = remaining.match(/^(\s*)(\d+)/)
      if (numberMatch) {
        parts.push(<span key={`${lineIndex}-numspace-${keyIndex++}`}>{numberMatch[1]}</span>)
        parts.push(
          <span key={`${lineIndex}-number-${keyIndex++}`} className='text-sky-300'>
            {numberMatch[2]}
          </span>
        )
        remaining = remaining.slice(numberMatch[0].length)
        continue
      }

      const boolMatch = remaining.match(/^(\s*)(true|false|null)/)
      if (boolMatch) {
        parts.push(<span key={`${lineIndex}-boolspace-${keyIndex++}`}>{boolMatch[1]}</span>)
        parts.push(
          <span key={`${lineIndex}-bool-${keyIndex++}`} className='text-rose-300'>
            {boolMatch[2]}
          </span>
        )
        remaining = remaining.slice(boolMatch[0].length)
        continue
      }

      const punctMatch = remaining.match(/^[{}\[\],]/)
      if (punctMatch) {
        parts.push(
          <span key={`${lineIndex}-punct-${keyIndex++}`} className='text-slate-500'>
            {punctMatch[0]}
          </span>
        )
        remaining = remaining.slice(1)
        continue
      }

      parts.push(<span key={`${lineIndex}-other-${keyIndex++}`}>{remaining[0]}</span>)
      remaining = remaining.slice(1)
    }

    return (
      <div key={lineIndex} className='leading-relaxed'>
        {parts}
      </div>
    )
  })

  return <>{highlighted}</>
}
