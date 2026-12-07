import { useEffect } from "react";
import { t, useLocale } from "./i18n";
import { go, useRoute } from "./lib/router";
import { SessionProvider, useSession } from "./lib/session";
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
  return (
    <SessionProvider>
      <Routes key={useLocale()} />
    </SessionProvider>
  );
}

/** Signed-out users see only sign in; users who have not finished onboarding see only onboarding. */
function Routes() {
  const route = useRoute();
  const { me } = useSession();
  const target = me === undefined ? null : me === null ? (route === "/signin" ? null : "/signin") : !me.onboarded ? (route.startsWith("/setup/") ? null : "/setup/1") : route === "/signin" ? "/" : null;
  useEffect(() => { if (target) go(target); }, [target]);
  if (me === undefined || target) return <div className="phone"><p className="center-col pad" role="status">{t("app.loading")}</p></div>;
  const setup = /^\/setup\/([1-4])$/.exec(route);
  const review = /^\/review\/([0-9a-f-]{36})$/.exec(route);
  const childRoute = /^\/child\/([0-9a-f-]{36})$/.exec(route);
  let screen;
  if (review) screen = <Review storyId={review[1]} />;
  else if (childRoute) screen = <ChildView storyId={childRoute[1]} />;
  else if (setup) screen = <Setup step={Number(setup[1]) as 1 | 2 | 3 | 4} />;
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
