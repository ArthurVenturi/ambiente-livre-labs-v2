---
title: Alfresco Migrator
categories:
  - ECM
software:
  - Alfresco Content Services
description: Extends Alfresco import and export capabilities to simplify data and content migration between repositories and external systems.
featured: false
repository: https://github.com/ambientelivre/alfresco-migrator
logo: /plugins/logos/alfresco.svg
github:
  stars: 98
  license: Apache-2.0
  contributorCount: 1
  downloadUrl: https://github.com/ambientelivre/alfresco-migrator/releases
  createdAt: '2024-11-20T10:12:00Z'
  updatedAt: '2026-10-28T14:03:11Z'
  htmlUrl: https://github.com/ambientelivre/alfresco-ecm
  owner:
    login: ambientelivre
    avatarUrl: https://avatars.githubusercontent.com/u/12345?v=4
  release:
    tag: 23.x
    publishedAt: '2026-02-10T09:00:00Z'
    url: https://github.com/ambientelivre/alfresco-ecm/releases/tag/v1.2.1
  contributors:
    - login: miguel
      avatarUrl: https://avatars.githubusercontent.com/u/97977665?v=4
      url: https://github.com/miguel
id: ALM
keywords:
  - Migration
kind: plugin
license: Apache-2.0
publisher: Ambiente Livre Labs
type: Migration
verified: true
---

# Alfresco Migrator

### Migrate from Alfresco to Alfresco

This plugin enhances Alfresco import and export capabilities, allowing tags, categories, and document versions to be migrated while preserving metadata and audit history.

![Migrator demo](https://raw.githubusercontent.com/ambientelivre/alfresco-migrator/main/docs/demostracao-migrator.gif)

## Compatibility

This add-on is compatible with Alfresco Community 5.2 and later. The project maintains a branch for each ACS version; for example, ACS 7.4 is on **`release/7.4`**, and the latest version is on **`master`**.

## Requirements

Requirements depend on your Alfresco ACS version. See the [supported platforms and languages](https://www.hyland.com/en/resources/alfresco-supported-platforms) page.

## Build

Releases are published on the repository's releases page. To use a SNAPSHOT version, clone and build the project locally:

1. Clone the repository:

```cmd
git clone https://github.com/ambientelivre/alfresco-migrator.git
```

2. Build and test:

```cmd
./run.sh build_test
```

3. Start the project locally:

```cmd
./run.sh build_start
```

4. Open Alfresco Share:

```
http://localhost:8180/share/
```

## Notes

- Site imports work **from site to site**, not from sites to folders. This preserves content integrity because sites and folders have different structures.
- Users must exist in the Alfresco database for their audit history to be imported. Otherwise, **`(user deleted)`** is appended to the corresponding username.

## Migrator properties

| Property | Default | Description |
| --- | --- | --- |
| `package-name` | `true` | Name of the exported file |
| `destination` | `true` | Destination for the exported file |
| `include-children` | `true` | Export child content from the selected folder |
| `include-self` | `false` | Export the selected folder itself |
| `include-versions` | `false` | Export all document versions |
| `run-in-background` | `true` | Run operations in the background without blocking the user |

## Credits

The user interface was adapted from the [**Import/Export ACP Tool for Alfresco Share**](https://github.com/atolcd/alfresco-share-import-export). It was extended to import multiple files in an `All-in-One` project and package Repository and Share in a single plug-in.

## Roadmap

- [ ] Refactor the code to follow Alfresco conventions
- [ ] Add tests for exporting and importing different documents and elements
- [ ] Improve user-interface feedback
- [ ] Contribute to the Alfresco community repository
