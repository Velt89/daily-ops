// The actions the Security Watcher shares with other agent sites, through its
// action bridge. bridge/agent-manifest.json loads this module in the bridge frame,
// which has no Security Watcher page. So it reads the curated blocklist directly,
// through the same security.js the page uses.
//
// Exactly one read is shared: the security briefing. No writes exist to share. The
// read has the same name as the page's own action (site-actions.js), so the
// network's instructions fit both.
import { securityBriefing } from "../security.js";

/**
 * Shares the security briefing with the Daily Ops front site, whose Ops Chief
 * calls this site's network. The read runs here, in a hidden frame on this site's
 * origin, in the visitor's browser.
 */
class BridgeActions {
  /**
   * The sites allowed to call this action: the Daily Ops front site, as an exact
   * origin. The briefing is public data, so "*" would also be allowed, but it
   * would share it with every site on the web. For local peer testing, add the
   * local front origin here temporarily; see ../README.md.
   */
  static CALLERS = [
    "https://daily-ops-front.vercel.app",
  ];

  /**
   * Register the shared read with the bridge's registry.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(BridgeActions.briefingAction());
  }

  /**
   * Describe the shared read of the security briefing.
   *
   * :return: The action definition.
   */
  static briefingAction() {
    return {
      name: "get_security_briefing",
      description: "Read the flagged-drainer blocklist: sites flagged in the last 7 days (defanged domain as plain text, flagged date, one-line reason) plus the total count, computed against the visitor's current date. Domains must stay defanged plain text — never links, never something to visit. Changes nothing. Call it before answering about drainers or site safety, and again in each turn that needs it: new ones are flagged daily.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: BridgeActions.readBriefing,
    };
  }

  /**
   * Return the security briefing, computed against now.
   *
   * :return: A promise of the briefing as plain JSON data.
   */
  static readBriefing() {
    return securityBriefing();
  }
}

export const registerActions = BridgeActions.registerActions;
