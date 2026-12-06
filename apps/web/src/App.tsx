import { useRoute } from "./lib/router";
import { ChildView } from "./screens/ChildView";
import { DevIndex } from "./screens/DevIndex";
import { Generating } from "./screens/Generating";
import { Home } from "./screens/Home";
import { NewStory } from "./screens/NewStory";
import { Review } from "./screens/Review";
import { Setup } from "./screens/Setup";
import { SignIn } from "./screens/SignIn";
import { Gallery, Library, Settings } from "./screens/Tabs";

export function App() {
  const route = useRoute();
  const setup = /^\/setup\/([1-4])$/.exec(route);
  let screen;
  if (setup) screen = <Setup step={Number(setup[1]) as 1 | 2 | 3 | 4} />;
  else
    switch (route) {
      case "/child": screen = <ChildView />; break;
      case "/signin": screen = <SignIn />; break;
      case "/new": screen = <NewStory />; break;
      case "/generating": screen = <Generating />; break;
      case "/review": screen = <Review />; break;
      case "/library": screen = <Library />; break;
      case "/gallery": screen = <Gallery />; break;
      case "/settings": screen = <Settings />; break;
      case "/screens": screen = <DevIndex />; break;
      default: screen = <Home />;
    }
  return <div className="phone">{screen}</div>;
}
