/**
 * Hypervisor / Cloud Provider Service Stub.
 *
 * Future backend adapter wrapping your virtualization stack
 * (e.g., Proxmox VE API, libvirt, OpenStack, or upstream cloud provider).
 *
 * Planned interface:
 * - provisionInstance(params)
 * - destroyInstance(providerInstanceId)
 * - getInstanceMetrics(providerInstanceId)
 * - performPowerAction(providerInstanceId, action)
 * - createSnapshot(providerInstanceId, label)
 * - listRegions() / listOsImages()
 */

export const hypervisorService = {
  // Stubbed — no external hypervisor calls yet.
};
