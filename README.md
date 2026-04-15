# NxBugRepro

This repository was generated with the following script:

 ## Reproduction

  This script reproduces the crash from scratch (uses `@latest` for `create-nx-workspace` and matches `@nx/nest`/`@nx/webpack`/`@nx/js` to whatever `nx` version the preset installs):

  ```bash
  #!/usr/bin/env bash
  set -euo pipefail

  REPRO_DIR="${REPRO_DIR:-$HOME/nx-bug-repro}"
  [ -e "$REPRO_DIR" ] && { echo "$REPRO_DIR exists"; exit 1; }

  PARENT_DIR="$(dirname "$REPRO_DIR")"
  NAME="$(basename "$REPRO_DIR")"

  cd "$PARENT_DIR"
  npx --yes create-nx-workspace@latest "$NAME" --preset=ts --pm=npm --nxCloud=skip
  cd "$REPRO_DIR"

  NX_VERSION="$(node -p "require('./package.json').devDependencies.nx")"
  npm i -D "@nx/nest@$NX_VERSION" "@nx/webpack@$NX_VERSION" "@nx/js@$NX_VERSION"

  npx nx g @nx/nest:app apps/api --linter=none --unitTestRunner=none --no-interactive
  npx nx g @nx/js:lib packages/my-lib --bundler=tsc --linter=none --unitTestRunner=none --no-interactive

  cat > apps/api/src/app/app.service.ts <<EOF
  import { Injectable } from '@nestjs/common';
  import { myLib } from '@$NAME/my-lib';

  @Injectable()
  export class AppService {
    getData() {
      return { message: myLib() };
    }
  }
  EOF

  npx nx serve api
  ```

  Inspect the offending shape directly without running the full repro:

  ```sh
  npx nx show project @<scope>/my-lib --json | jq '.targets.build.outputs'
  # first entry is a glob, not a directory or file path
  ```

  Minimal reproduction of the crash with *no Nx in the loop at all* — just Node plus the 20-line require-override — after `nx build api`:

  ```sh
  NX_FILE_TO_RUN="$PWD/apps/api/dist/main.js" \
  NX_MAPPINGS='{"@<scope>/my-lib":"'"$PWD"'/packages/my-lib/dist/**/*.{js,cjs,mjs,jsx,d.ts,d.cts,d.mts}{,.map}"}' \
    node node_modules/@nx/js/src/executors/node/node-with-require-overrides.js
  ```

  Same `MODULE_NOT_FOUND` on the glob path. Proves the entire chain collapses to: the executor hands a glob to `require()`.









<a alt="Nx logo" href="https://nx.dev" target="_blank" rel="noreferrer"><img src="https://raw.githubusercontent.com/nrwl/nx/master/images/nx-logo.png" width="45"></a>

✨ Your new, shiny [Nx workspace](https://nx.dev) is ready ✨.

[Learn more about this workspace setup and its capabilities](https://nx.dev/nx-api/js?utm_source=nx_project&amp;utm_medium=readme&amp;utm_campaign=nx_projects) or run `npx nx graph` to visually explore what was created. Now, let's get you up to speed!

## Generate a library

```sh
npx nx g @nx/js:lib packages/pkg1 --publishable --importPath=@my-org/pkg1
```

## Run tasks

To build the library use:

```sh
npx nx build pkg1
```

To run any task with Nx use:

```sh
npx nx <target> <project-name>
```

These targets are either [inferred automatically](https://nx.dev/concepts/inferred-tasks?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) or defined in the `project.json` or `package.json` files.

[More about running tasks in the docs &raquo;](https://nx.dev/features/run-tasks?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

## Versioning and releasing

To version and release the library use

```
npx nx release
```

Pass `--dry-run` to see what would happen without actually releasing the library.

[Learn more about Nx release &raquo;](https://nx.dev/features/manage-releases?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

## Keep TypeScript project references up to date

Nx automatically updates TypeScript [project references](https://www.typescriptlang.org/docs/handbook/project-references.html) in `tsconfig.json` files to ensure they remain accurate based on your project dependencies (`import` or `require` statements). This sync is automatically done when running tasks such as `build` or `typecheck`, which require updated references to function correctly.

To manually trigger the process to sync the project graph dependencies information to the TypeScript project references, run the following command:

```sh
npx nx sync
```

You can enforce that the TypeScript project references are always in the correct state when running in CI by adding a step to your CI job configuration that runs the following command:

```sh
npx nx sync:check
```

[Learn more about nx sync](https://nx.dev/reference/nx-commands#sync)

## Set up CI!

### Step 1

To connect to Nx Cloud, run the following command:

```sh
npx nx connect
```

Connecting to Nx Cloud ensures a [fast and scalable CI](https://nx.dev/ci/intro/why-nx-cloud?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) pipeline. It includes features such as:

- [Remote caching](https://nx.dev/ci/features/remote-cache?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [Task distribution across multiple machines](https://nx.dev/ci/features/distribute-task-execution?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [Automated e2e test splitting](https://nx.dev/ci/features/split-e2e-tasks?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [Task flakiness detection and rerunning](https://nx.dev/ci/features/flaky-tasks?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

### Step 2

Use the following command to configure a CI workflow for your workspace:

```sh
npx nx g ci-workflow
```

[Learn more about Nx on CI](https://nx.dev/ci/intro/ci-with-nx#ready-get-started-with-your-provider?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

## Install Nx Console

Nx Console is an editor extension that enriches your developer experience. It lets you run tasks, generate code, and improves code autocompletion in your IDE. It is available for VSCode and IntelliJ.

[Install Nx Console &raquo;](https://nx.dev/getting-started/editor-setup?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

## Useful links

Learn more:

- [Learn more about this workspace setup](https://nx.dev/nx-api/js?utm_source=nx_project&amp;utm_medium=readme&amp;utm_campaign=nx_projects)
- [Learn about Nx on CI](https://nx.dev/ci/intro/ci-with-nx?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [Releasing Packages with Nx release](https://nx.dev/features/manage-releases?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [What are Nx plugins?](https://nx.dev/concepts/nx-plugins?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

And join the Nx community:
- [Discord](https://go.nx.dev/community)
- [Follow us on X](https://twitter.com/nxdevtools) or [LinkedIn](https://www.linkedin.com/company/nrwl)
- [Our Youtube channel](https://www.youtube.com/@nxdevtools)
- [Our blog](https://nx.dev/blog?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
