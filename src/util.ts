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

type Platform = {
  name: string;
  extension: string;
  /** Maps process.arch to the architecture used in the release asset name. */
  arches: Record<string, string>;
};

// Only architectures that GitHub actually provides hosted runners for are
// listed here.
const PLATFORMS: Record<string, Platform> = {
  darwin: {
    name: "darwin",
    extension: "",
    arches: { arm64: "arm64", x64: "amd64" },
  },
  linux: {
    name: "linux",
    extension: "",
    arches: { arm64: "arm64", x64: "amd64" },
  },
  win32: {
    name: "windows",
    extension: ".exe",
    // shfmt does not publish a windows arm64 build; the amd64 build runs
    // under the x64 emulation that windows 11 on arm provides.
    arches: { arm64: "amd64", x64: "amd64" },
  },
};

/**
 * Returns the release asset name for the given version, platform and
 * architecture.
 *
 * @param version The shfmt version without the leading "v"
 * @param platform The value of process.platform
 * @param arch The value of process.arch
 */
export function getArtifactName(
  version: string,
  platform: string,
  arch: string,
): string {
  const target = PLATFORMS[platform];

  if (target === undefined) {
    throw new Error(`Unsupported platform: ${platform}`);
  }

  const archName = target.arches[arch];

  if (archName === undefined) {
    throw new Error(`Unsupported architecture on ${platform}: ${arch}`);
  }

  return `shfmt_v${version}_${target.name}_${archName}${target.extension}`;
}

export function extractVersionFromUrl(url: string): string {
  const regex = /^https:\/\/github\.com\/mvdan\/sh\/releases\/tag\/v(.*)$/;
  const match = url.match(regex);
  if (match === null) {
    return "";
  } else {
    return match[1];
  }
}
