"use server";

/**
 * Server Actions for VPS lifecycle management.
 *
 * Planned actions (not implemented yet):
 * - createServerAction(input): Validate payload, check balance, enqueue provisioning
 * - deleteServerAction(serverId): Terminate VPS instance and release IP allocations
 * - powerAction(serverId, action): start | stop | reboot | force_stop
 * - rebuildServerAction(serverId, osImageId): Reinstall operating system image
 * - resizeServerAction(serverId, planId): Upgrade/downgrade instance plan
 */

export {};
