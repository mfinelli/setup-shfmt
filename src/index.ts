/**
 * Copyright 2021 Mario Finelli
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import * as core from "@actions/core";
import * as exec from "@actions/exec";
import * as https from "https";
import * as io from "@actions/io";
import * as os from "os";
import * as path from "path";
import * as tc from "@actions/tool-cache";

import { extractVersionFromUrl, getArtifactName } from "./util.js";

const URLBASE = "https://github.com/mvdan/sh";

async function getLatestVersionUrl(): Promise<string> {
  return new Promise((resolve, reject) => {
    https.get(`${URLBASE}/releases/latest`, (res) => {
      const { statusCode } = res;

      if (statusCode !== 302) {
        reject(
          new Error(`Unable to get latest release (status code: ${statusCode}`),
        );
      } else if (String(res.headers["location"]) === "") {
        reject(
          new Error(
            `Unable to get latest release (location: ${res.headers["location"]})`,
          ),
        );
      } else {
        resolve(String(res.headers["location"]));
      }
    });
  });
}

async function run(): Promise<void> {
  let version = core.getInput("shfmt-version");

  try {
    if (version === "latest") {
      let latestUrl = await getLatestVersionUrl();
      version = extractVersionFromUrl(latestUrl);
      core.info("Downloading shfmt version " + version + " from " + latestUrl);
    }

    const artifact = getArtifactName(version, process.platform, process.arch);
    const binName = process.platform === "win32" ? "shfmt.exe" : "shfmt";

    const binPath = path.join(os.homedir(), "bin");
    const binFilePath = path.join(binPath, binName);

    await io.mkdirP(binPath);
    // downloadTool refuses to overwrite, so a repeated invocation in the same
    // job would otherwise fail.
    await io.rmRF(binFilePath);
    // Downloading straight to the destination avoids moving the file, which
    // fails on windows because RUNNER_TEMP is on a different drive than the
    // user's home directory.
    await tc.downloadTool(
      `${URLBASE}/releases/download/v${version}/${artifact}`,
      binFilePath,
    );

    if (process.platform !== "win32") {
      await exec.exec("chmod", ["+x", binFilePath]);
    }

    core.addPath(binPath);
  } catch (error) {
    if (error instanceof Error) {
      core.setFailed(error.message);
    } else {
      core.setFailed("action failed and didn't return an error type!");
    }
  }
}

run();
