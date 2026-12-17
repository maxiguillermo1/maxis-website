import nextVitals from 'eslint-config-next/core-web-vitals'

const config = [{ ignores: ['.next/**', 'out/**'] }, ...nextVitals]

export default config
