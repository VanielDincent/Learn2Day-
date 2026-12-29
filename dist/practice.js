// Topics that learners add themselves get a simple workspace that saves as they type.
function savePractice(id, key, value) {
  const topic = topics.find(item => item.id === id);
  topic.practice = { ...topic.practice, [key]: value };
  persist();
}
function practicePanel(t) {
  return '<section class="practice" data-topic="' + t.id + '"><h3>Practice</h3><p>' + esc(t.task) + '</p><label>Your workspace<textarea name="draft" placeholder="Write your steps, code or test cases here.">' + esc(t.practice?.draft) + '</textarea></label><details><summary>Show the hint</summary><p>' + esc(t.hint) + '</p></details></section>';
}
