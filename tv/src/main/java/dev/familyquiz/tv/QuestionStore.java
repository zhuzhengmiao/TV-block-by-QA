package dev.familyquiz.tv;

import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;
import org.json.JSONArray;
import org.json.JSONObject;
import org.json.JSONException;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

final class QuestionStore extends SQLiteOpenHelper {
    static final String STARTER_PACK = "original-starter";
    enum EnglishUnit {
        UNIT_1("pep6a-unit1", "Unit 1 Amazing places", 2),
        UNIT_2("pep6a-unit2", "Unit 2 Getting together", 3),
        UNIT_3("pep6a-unit3", "Unit 3 Healthy life", 3),
        UNIT_4("pep6a-unit4", "Unit 4 Managing money well", 3),
        UNIT_5("pep6a-unit5", "Unit 5 Exploring space", 3),
        UNIT_6("pep6a-unit6", "Unit 6 Energy, nature and us", 3),
        REVISION("pep6a-revision", "Revision Learning in museums", 3);

        final String pack;
        final String title;
        final int introducedIn;

        EnglishUnit(String pack, String title, int introducedIn) {
            this.pack = pack;
            this.title = title;
            this.introducedIn = introducedIn;
        }

        static EnglishUnit forPack(String pack) {
            for (EnglishUnit unit : values()) {
                if (unit.pack.equals(pack)) return unit;
            }
            return null;
        }
    }

    private final Context context;

    QuestionStore(Context context) {
        super(context, "family-practice.db", null, 3);
        this.context = context.getApplicationContext();
    }

    @Override public void onCreate(SQLiteDatabase db) {
        db.execSQL("CREATE TABLE question(id TEXT PRIMARY KEY, pack TEXT NOT NULL, revision INTEGER NOT NULL, edition TEXT NOT NULL, grade INTEGER NOT NULL, subject TEXT NOT NULL, level TEXT NOT NULL, type TEXT NOT NULL, prompt TEXT NOT NULL, choices TEXT NOT NULL, answer INTEGER NOT NULL, hint TEXT NOT NULL, explanation TEXT NOT NULL DEFAULT '')");
        importPack(db, "starter.json");
        importNewUnits(db, 0);
    }

    private void importNewUnits(SQLiteDatabase db, int previousVersion) {
        for (EnglishUnit unit : EnglishUnit.values()) {
            if (unit.introducedIn > previousVersion) importPack(db, unit.pack + ".json");
        }
    }

    private void importPack(SQLiteDatabase db, String filename) {
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(
                context.getAssets().open(filename), "UTF-8"))) {
            StringBuilder json = new StringBuilder();
            for (String line; (line = reader.readLine()) != null;) json.append(line);
            JSONObject pack = new JSONObject(json.toString());
            JSONArray items = pack.getJSONArray("items");
            for (int i = 0; i < items.length(); i++) {
                JSONObject item = items.getJSONObject(i);
                ContentValues row = new ContentValues();
                for (String key : new String[]{"id", "subject", "level", "type", "prompt", "hint"})
                    row.put(key, item.getString(key));
                row.put("explanation", item.optString("explanation", ""));
                row.put("pack", pack.getString("id"));
                row.put("revision", pack.getInt("revision"));
                row.put("edition", pack.getString("edition"));
                row.put("grade", pack.getInt("grade"));
                JSONArray choices = item.getJSONArray("options");
                int answer = item.getInt("answer");
                if (choices.length() < 2 || answer < 0 || answer >= choices.length())
                    throw new IllegalStateException("题目选项无效：" + item.getString("id"));
                row.put("choices", choices.toString());
                row.put("answer", answer);
                db.insertOrThrow("question", null, row);
            }
        } catch (IOException | JSONException error) {
            throw new IllegalStateException("内置题库读取失败", error);
        }
    }

    @Override public void onUpgrade(SQLiteDatabase db, int from, int to) {
        if (to != 3 || (from != 1 && from != 2)) {
            throw new IllegalStateException("尚无此数据库版本的迁移：" + from + " → " + to);
        }
        if (from == 1) {
            db.execSQL("ALTER TABLE question ADD COLUMN explanation TEXT NOT NULL DEFAULT ''");
        }
        importNewUnits(db, from);
    }

    static final class Question {
        final String prompt, hint, explanation;
        final List<String> choices = new ArrayList<>();
        final int answer;
        Question(Cursor cursor) throws JSONException {
            explanation = cursor.getString(4);
            prompt = cursor.getString(0);
            hint = cursor.getString(1);
            answer = cursor.getInt(2);
            JSONArray options = new JSONArray(cursor.getString(3));
            for (int i = 0; i < options.length(); i++) choices.add(options.getString(i));
        }
    }

    List<Question> questions(String pack, String subject) {
        List<Question> questions = new ArrayList<>();
        try (Cursor cursor = getReadableDatabase().rawQuery(
                "SELECT prompt,hint,answer,choices,explanation FROM question WHERE pack=? AND subject=? ORDER BY id",
                new String[]{pack, subject})) {
            while (cursor.moveToNext()) questions.add(new Question(cursor));
        } catch (JSONException error) {
            throw new IllegalStateException("选项读取失败", error);
        }
        return questions;
    }
}
