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

import { extractVersionFromUrl, getArtifactName } from "./util.js";

describe("extractVersionFromUrl", () => {
  test("returns the expected version", () => {
    let url = "https://github.com/mvdan/sh/releases/tag/v3.3.1";
    expect(extractVersionFromUrl(url)).toBe("3.3.1");
  });
});

describe("getArtifactName", () => {
  test.each([
    ["linux", "x64", "shfmt_v3.15.0_linux_amd64"],
    ["linux", "arm64", "shfmt_v3.15.0_linux_arm64"],
    ["darwin", "x64", "shfmt_v3.15.0_darwin_amd64"],
    ["darwin", "arm64", "shfmt_v3.15.0_darwin_arm64"],
    ["win32", "x64", "shfmt_v3.15.0_windows_amd64.exe"],
    // shfmt has no windows arm64 build; windows on arm runs the amd64 one.
    ["win32", "arm64", "shfmt_v3.15.0_windows_amd64.exe"],
  ])("returns the asset for %s %s", (platform, arch, expected) => {
    expect(getArtifactName("3.15.0", platform, arch)).toBe(expected);
  });

  test.each([
    // No GitHub-hosted runners exist for these, so they are not supported.
    ["linux", "ia32"],
    ["linux", "arm"],
    ["win32", "ia32"],
    ["freebsd", "x64"],
    ["linux", "ppc64"],
  ])("throws for unsupported %s %s", (platform, arch) => {
    expect(() => getArtifactName("3.15.0", platform, arch)).toThrow();
  });
});
