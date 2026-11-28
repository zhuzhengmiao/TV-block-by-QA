package dev.familyquiz.tv;

import android.app.Activity;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import java.util.List;

public final class PracticeActivity extends Activity {
    private static final int INK = Color.rgb(48, 70, 99);
    private static final int PAPER = Color.rgb(255, 241, 214);
    private static final int ROUND_SIZE = 3;
    private LinearLayout page;
    private QuestionStore store;
    private List<QuestionStore.Question> questions;
    private String pack = QuestionStore.STARTER_PACK;
    private String subject;
    private int group = -1;
    private boolean reviewing;
    private int position;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        store = new QuestionStore(this);
        subject = state == null ? null : state.getString("subject");
        if (state != null) pack = state.getString("pack", QuestionStore.STARTER_PACK);
        if (subject != null) {
            group = state.getInt("group", -1);
            reviewing = state.getBoolean("reviewing");
            questions = store.questions(pack, subject);
            position = state.getInt("position");
        }
        render();
    }

    private int dp(int n) { return Math.round(n * getResources().getDisplayMetrics().density); }

    private void render() {
        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        scroll.setBackgroundColor(PAPER);
        page = new LinearLayout(this);
        page.setOrientation(LinearLayout.VERTICAL);
        page.setGravity(Gravity.CENTER_VERTICAL);
        page.setPadding(dp(44), dp(20), dp(44), dp(20));
        scroll.addView(page);
        setContentView(scroll);
        QuestionStore.EnglishUnit unit = QuestionStore.EnglishUnit.forPack(pack);
        if (subject == null && unit != null) {
            label("续看票   /   六年级英语上册", 17);
            label("选择单元", 32);
            page.setGravity(Gravity.TOP);
            for (QuestionStore.EnglishUnit entry : QuestionStore.EnglishUnit.values()) {
                Button button = action(entry.title, () -> openPack(entry.pack, "英语"));
                if (entry == unit) button.requestFocus();
            }
            return;
        }
        if (subject == null) {
            label("续看票   /   离线题库", 17);
            label("今天练什么？", 32);
            label("本机：" + Build.MANUFACTURER + "  " + Build.MODEL, 15);
            action("六年级英语上册 · 选择单元",
                    () -> showUnits(QuestionStore.EnglishUnit.UNIT_1.pack));
            label("三年级通用练习", 17);
            for (String name : new String[]{"语文", "数学", "英语"})
                action(name, () -> openPack(QuestionStore.STARTER_PACK, name));
            return;
        }
        boolean gradeSix = unit != null;
        label(gradeSix ? "六年级英语上册  /  " + unit.title : subject + "   /   三年级", 17);
        if (questions.isEmpty()) {
            label("这套题库暂时没有可用题目", 26);
            action("回到题库", this::home);
            return;
        }
        if (gradeSix && group < 0) {
            label("选择一组练习", 32);
            label("每组 3 题，答错可以重试。", 17);
            for (int offset = 0; offset < questions.size(); offset += ROUND_SIZE) {
                final int index = offset / ROUND_SIZE;
                action("第 " + (index + 1) + " 组", () -> startGroup(index));
            }
            return;
        }

        int start = gradeSix ? group * ROUND_SIZE : 0;
        int total = gradeSix ? Math.min(ROUND_SIZE, questions.size() - start) : questions.size();
        if (position >= total) {
            label("本组 " + total + " 题已全部答对", 32);
            if (gradeSix && start + total < questions.size())
                action("练习下一组", () -> startGroup(group + 1));
            if (gradeSix) {
                action("选择其他组", () -> startGroup(-1));
                action("选择其他单元", () -> showUnits(pack));
            }
            action("回到题库", this::home);
            return;
        }
        QuestionStore.Question item = questions.get(start + position);
        label("第 " + (position + 1) + " 题，共 " + total + " 题", 16);
        label(item.prompt, 26);
        if (reviewing) {
            label("答对了 · " + item.choices.get(item.answer), 20);
            label(item.explanation, 17);
            action(position + 1 == total ? "完成本组" : "下一题", this::advance);
            return;
        }
        TextView feedback = new TextView(this);
        for (int i = 0; i < item.choices.size(); i++) {
            final int choice = i;
            action(item.choices.get(i), () -> {
                if (choice != item.answer) {
                    feedback.setText("再试一次。" + item.hint);
                } else if (item.explanation.isEmpty()) {
                    advance();
                } else {
                    reviewing = true;
                    render();
                }
            });
        }
        feedback.setTextColor(INK);
        feedback.setTextSize(17);
        feedback.setAccessibilityLiveRegion(android.view.View.ACCESSIBILITY_LIVE_REGION_POLITE);
        page.addView(feedback);
    }

    private void label(String value, int size) {
        TextView view = new TextView(this);
        view.setText(value);
        view.setTextSize(size);
        view.setTextColor(INK);
        view.setPadding(0, 0, 0, dp(9));
        page.addView(view);
    }

    private Button action(String title, Runnable handler) {
        Button button = new Button(this);
        button.setAllCaps(false);
        button.setText(title);
        button.setTextSize(20);
        button.setTextColor(INK);
        button.setBackgroundTintList(new ColorStateList(
            new int[][]{{android.R.attr.state_focused}, {}},
            new int[]{Color.rgb(255, 184, 144), Color.rgb(244, 229, 204)}));
        button.setOnClickListener(view -> handler.run());
        page.addView(button);
        return button;
    }

    private void showUnits(String selectedPack) {
        subject = null;
        pack = selectedPack;
        startGroup(-1);
    }

    private void openPack(String id, String name) {
        pack = id;
        subject = name;
        questions = store.questions(pack, subject);
        startGroup(-1);
    }

    private void startGroup(int index) {
        group = index;
        position = 0;
        reviewing = false;
        render();
    }

    private void advance() {
        reviewing = false;
        position++;
        render();
    }

    private void home() {
        subject = null;
        pack = QuestionStore.STARTER_PACK;
        startGroup(-1);
    }

    @Override public void onBackPressed() {
        if (subject == null && pack.equals(QuestionStore.STARTER_PACK)) super.onBackPressed();
        else if (group >= 0) startGroup(-1);
        else if (subject != null && !pack.equals(QuestionStore.STARTER_PACK)) showUnits(pack);
        else home();
    }

    @Override public void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        state.putString("pack", pack);
        state.putInt("group", group);
        state.putBoolean("reviewing", reviewing);
        state.putString("subject", subject);
        state.putInt("position", position);
    }
    @Override public void onDestroy() { store.close(); super.onDestroy(); }
}
