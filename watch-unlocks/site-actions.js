// Registers the Unlock Watcher's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
//
// Exactly one action, a read: the unlock briefing. There are no writes anywhere in
// Daily Ops. The same action is shared with the Ops Chief through the bridge
// (bridge/bridge-actions.js), with the same name, so the network's instructions
// fit both.
import { App } from "./script.js";

/**
 * Describes the Unlock Watcher's operations as actions agents can call.
 *
 * The runtime checks arguments against inputSchema before execute runs.
 */
class SiteActions {
  /**
   * Register every site action with the runtime.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(SiteActions.briefingAction());
  }

  /**
   * Describe the read action that returns the unlock briefing.
   *
   * :return: The action definition.
   */
  static briefingAction() {
    return {
      name: "get_unlock_briefing",
      description: "Read the watched locked tokens: name, contract, lock state probed live from BNB Chain just now (locked, unlocked or unknown), watched balance, token state and pool reserves where listed. A token marked unknown could not be read; never guess its state. Changes nothing; the probe is simulated, never broadcast. Call it before answering about unlocks, and again in each turn that needs it: locks can lift any time.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: SiteActions.readBriefing,
    };
  }

  /**
   * Return the unlock briefing, read live.
   *
   * :return: A promise of the briefing as plain JSON data.
   */
  static readBriefing() {
    return App.page.getBriefing();
  }
}

export const registerActions = SiteActions.registerActions;
