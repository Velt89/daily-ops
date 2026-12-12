// Registers the Security Watcher's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
//
// Exactly one action, a read: the security briefing. There are no writes anywhere in
// Daily Ops. The same action is shared with the Ops Chief through the bridge
// (bridge/bridge-actions.js), with the same name, so the network's instructions
// fit both.
import { App } from "./script.js";

/**
 * Describes the Security Watcher's operations as actions agents can call.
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
   * Describe the read action that returns the security briefing.
   *
   * :return: The action definition.
   */
  static briefingAction() {
    return {
      name: "get_security_briefing",
      description: "Read the flagged-drainer blocklist: sites flagged in the last 7 days (defanged domain as plain text, flagged date, one-line reason) plus the total count, computed against the visitor's current date. Domains must stay defanged plain text — never links, never something to visit. Changes nothing. Call it before answering about drainers or site safety, and again in each turn that needs it: new ones are flagged daily.",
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
   * Return the security briefing, computed against now.
   *
   * :return: A promise of the briefing as plain JSON data.
   */
  static readBriefing() {
    return App.page.getBriefing();
  }
}

export const registerActions = SiteActions.registerActions;
