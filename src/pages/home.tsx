import { Button } from '#/components/ui/button'
import { m } from '#/paraglide/messages.js'

export function Home() {
  return (
    <div>
      <h1>{m.home_title()}</h1>
      <p>{m.home_description()}</p>
      <div>
        <Button>Click me</Button>
      </div>
    </div>
  )
}
