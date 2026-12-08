export interface PluginStoreRegistry {
  manifest_version: number
  name: string
  base_url: string
  homepage?: string
  last_modified?: string
  maintainers?: PluginStoreRegistryMaintainer[]
  repository?: PluginStoreRegistryRepository
  packages: PluginStorePackage[]
}

export interface PluginStoreRegistryMaintainer {
  name: string
  email?: string
}

export interface PluginStoreRegistryRepository {
  type: 'git'
  url: string
}

export interface PluginStorePackage {
  id: string
  name: string
  /** npm package name, referenced by other packages' peer_dependencies */
  package_name?: string
  version: string
  description?: string
  author?: string
  license?: string
  categories?: string[]
  loader: PluginStorePackageLoader
  /** package.json peerDependencies, omitted when absent */
  peer_dependencies?: Record<string, string>
}

export interface PluginStorePackageLoader {
  kind: 'autoload' | 'module' | 'umd' | 'styles'
  entry?: string
  styles?: string[]
  main_export?: string
}
