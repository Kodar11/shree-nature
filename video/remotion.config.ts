// See https://www.remotion.dev/docs/config
import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setCodec("h264");
Config.setCrf(16); // high quality for social upload (platforms re-encode)
Config.setPixelFormat("yuv420p");
Config.setAudioCodec("aac");
Config.setAudioBitrate("320k");
Config.setOverwriteOutput(true);

// Use a locally installed Chrome when REMOTION_CHROME is set (e.g. offline
// build machines); otherwise Remotion downloads its pinned headless shell.
if (process.env.REMOTION_CHROME) {
  Config.setBrowserExecutable(process.env.REMOTION_CHROME);
  Config.setChromeMode("chrome-for-testing");
}
