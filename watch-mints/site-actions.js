// Registers the Mint Watcher's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
//
// Exactly one action, a read: the mint briefing. There are no writes anywhere in
// Daily Ops. The same action is shared with the Ops Chief through the bridge
// (bridge/bridge-actions.js), with the same name, so the network's instructions
// fit both.
import { App } from "./script.js";

/**
 * Describes the Mint Watcher's operations as actions agents can call.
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
   * Describe the read action that returns the mint briefing.
   *
   * :return: The action definition.
   */
  static briefingAction() {
    return {
      name: "get_mint_briefing",
      description: "Read the verified free-mint lanes: name, contract, cap, minted and remaining read live from BNB Chain just now, gate, free path and caveats. A lane marked unknown could not be read; never guess its numbers. Changes nothing. Call it before answering about free mints, and again in each turn that needs it: supplies move.",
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
   * Return the mint briefing, read live.
   *
   * :return: A promise of the briefing as plain JSON data.
   */
  static readBriefing() {
    return App.page.getBriefing();
  }
}

export const registerActions = SiteActions.registerActions;
