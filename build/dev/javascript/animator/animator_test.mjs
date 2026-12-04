//# sourceMappingURL=animator_test.mjs.map
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $autograders from "./autograders.mjs";
import * as $extension from "./extension_test.mjs";
import { toList } from "./gleam.mjs";
import * as $grader from "./grader.mjs";
import { check, question, untimed_check } from "./grader.mjs";
import * as $interpreter_questions from "./interpreter_questions.mjs";
import * as $test_ids from "./test_ids_test.mjs";

export function main() {
  return $grader.main(
    $list.append(
      $interpreter_questions.all(),
      toList([
        question(
          "q9",
          0,
          toList([
            check("canvas_id_test", $test_ids.canvas_id_test),
            check("code_editor_id_test", $test_ids.code_editor_id_test),
          ]),
        ),
        question(
          "q10",
          0,
          toList([
            check("shape_slider_id_test", $test_ids.shape_slider_id_test),
            check("speed_slider_id_test", $test_ids.speed_slider_id_test),
          ]),
        ),
        question(
          "q11",
          0,
          toList([
            check("drawing_select_id_test", $test_ids.drawing_select_id_test),
          ]),
        ),
        question(
          "q12",
          0,
          toList([
            check("extension_description_test", $extension.description_test),
          ]),
        ),
        question(
          "q13",
          1,
          toList([
            untimed_check(
              "deployment_autograder_test",
              $autograders.deployment_autograder_test,
            ),
          ]),
        ),
        question(
          "q14",
          1,
          toList([
            untimed_check(
              "video_autograder_test",
              $autograders.video_autograder_test,
            ),
          ]),
        ),
      ]),
    ),
  );
}
