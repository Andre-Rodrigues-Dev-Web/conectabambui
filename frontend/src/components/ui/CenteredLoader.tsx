import styled from 'styled-components'
import { Spinner } from '@/components/ui/primitives'

const Shell = styled.div`
  min-height: 60vh;
  display: grid;
  place-items: center;
`

export function CenteredLoader() {
  return (
    <Shell>
      <Spinner />
    </Shell>
  )
}
