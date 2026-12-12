// Registers the Daily Ops front page's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
//
// The front site has exactly one action, a read: today's date and the watcher
// directory. There are no writes anywhere in Daily Ops. The briefing's facts come
// from the four watcher sites, not from this page.
import { App } from "./script.js";

/**
 * Describes the front page's operations as actions the Ops Chief can call.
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
    actions.register(SiteActions.readStateAction());
  }

  /**
   * Describe the read action that returns today and the watcher directory.
   *
   * :return: The action definition.
   */
  static readStateAction() {
    return {
      name: "get_ops_state",
      description: "Read today's date, the four watcher sites (name, network, link, what each one reads) and the report-only rule. Changes nothing. Call it first for any briefing, so the watcher requests carry today's date and the briefing can cite each watcher's link.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: SiteActions.readState,
    };
  }

  /**
   * Return the front site's state.
   *
   * :return: The state as plain JSON data.
   */
  static readState() {
    return App.page.getState();
  }
}

export const registerActions = SiteActions.registerActions;
