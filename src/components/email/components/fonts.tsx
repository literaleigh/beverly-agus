import { Font } from '@react-email/components'

export const Fonts = () => {
  return (
    <>
      {/* <Font */}
      {/*   fontFamily="JetBrains Mono Variable" */}
      {/*   fallbackFontFamily="monospace" */}
      {/*   webFont={{ */}
      {/*     url: 'https://cdn.jsdelivr.net/fontsource/fonts/jetbrains-mono:vf@latest/latin-wght-normal.woff2', */}
      {/*     format: 'woff2', */}
      {/*   }} */}
      {/* /> */}
      <Font
        fontFamily="Nunito Variable"
        fallbackFontFamily="sans-serif"
        webFont={{
          url: 'https://cdn.jsdelivr.net/fontsource/fonts/nunito:vf@latest/latin-wght-normal.woff2',
          format: 'woff2',
        }}
      />
    </>
  )
}
